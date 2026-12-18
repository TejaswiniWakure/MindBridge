const axios = require('axios');
const WellnessPlan = require('../models/WellnessPlan');
const AssessmentResult = require('../models/AssessmentResult');

const GEMINI_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.8-flash-lite',
  'gemini-3.5-flash-lite'
];

const GROQ_MODELS = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'llama-3.3-70b-versatile',
  'qwen/qwen3.8-27b'
];

async function buildUserContext(user) {
  const parts = [];
  const name = user?.preferredName || user?.name || 'there';
  parts.push(`User name: ${name}`);

  try {
    const results = await AssessmentResult.find({
      $or: [{ user: user._id }, { userId: user._id }]
    })
      .sort({ completedAt: -1, createdAt: -1 })
      .limit(4);

    if (results.length > 0) {
      const summary = results
        .map((r) => `${r.assessmentId}: ${r.totalScore}/${r.maxScore || '?'} (${r.severity || 'recorded'})`)
        .join(', ');
      parts.push(`Recent screening results: ${summary}`);
    }
  } catch (err) {
    // Non-fatal context lookup
  }

  try {
    const plan = await WellnessPlan.findOne({
      userId: user._id,
      status: { $in: ['ACTIVE', 'DRAFT'] }
    }).sort({ createdAt: -1 });

    if (plan) {
      let currentDay = 1;
      if (plan.status === 'ACTIVE' && plan.startDate) {
        currentDay = Math.max(
          1,
          Math.min(
            plan.duration || 15,
            Math.floor((Date.now() - new Date(plan.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1
          )
        );
      }
      const todaysItems = (plan.items || [])
        .filter((item) => item.dayNumber === currentDay)
        .map((item) => `${item.title} (${item.completed ? 'completed' : 'pending'})`);

      parts.push(
        `Wellness Plan: "${plan.title}" (${plan.status}, Day ${currentDay} of ${plan.duration || 15})`
      );
      if (todaysItems.length > 0) {
        parts.push(`Today's plan activities: ${todaysItems.join('; ')}`);
      }
    }
  } catch (err) {
    // Non-fatal context lookup
  }

  return parts.join('\n');
}

async function callGemini(apiKey, systemInstruction, contents) {
  const payload = {
    systemInstruction: {
      parts: [{ text: systemInstruction }]
    },
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 600
    }
  };

  // Use Google AI Studio Generative Language endpoint directly (fast, no Vertex timeout loops)
  let lastError = null;
  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const { data } = await axios.post(url, payload, {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 12000
      });

      const text = data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join('\n')
        ?.trim();

      if (text) return text;
    } catch (err) {
      lastError = err;
      const status = err?.response?.status;
      if (![404, 429, 503].includes(status)) {
        throw err;
      }
    }
  }
  throw lastError || new Error('Gemini API returned an empty response');
}

async function discoverGroqChatModels(apiKey) {
  try {
    const { data } = await axios.get('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${apiKey}` },
      timeout: 8000
    });
    const list = Array.isArray(data?.data) ? data.data : [];
    const excluded = /(whisper|orpheus|guard|tts|embed|moderation)/i;
    return list
      .filter((m) => m?.id && !excluded.test(m.id))
      .map((m) => m.id);
  } catch {
    return [];
  }
}

async function callGroq(apiKey, systemInstruction, recentHistory, currentMessage) {
  const messages = [
    { role: 'system', content: systemInstruction },
    ...recentHistory
      .filter((m) => m && m.text)
      .map((m) => ({
        role: m.role === 'assistant' || m.role === 'model' ? 'assistant' : 'user',
        content: String(m.text)
      })),
    { role: 'user', content: String(currentMessage).trim() }
  ];

  const tryModel = async (model) => {
    const { data } = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model,
        messages,
        temperature: 0.7,
        max_tokens: 600
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        timeout: 15000
      }
    );
    return data?.choices?.[0]?.message?.content?.trim();
  };

  let lastError = null;
  for (const model of GROQ_MODELS) {
    try {
      const text = await tryModel(model);
      if (text) return text;
    } catch (err) {
      lastError = err;
      const status = err?.response?.status;
      if (![400, 404, 429, 503].includes(status)) {
        throw err;
      }
    }
  }

  // Fallback: dynamically query available chat models for this Groq API key
  const availableModels = await discoverGroqChatModels(apiKey);
  for (const model of availableModels) {
    if (GROQ_MODELS.includes(model)) continue;
    try {
      const text = await tryModel(model);
      if (text) return text;
    } catch (err) {
      lastError = err;
      const status = err?.response?.status;
      if (![400, 404, 429, 503].includes(status)) {
        throw err;
      }
    }
  }

  throw lastError || new Error('Groq API returned an empty response');
}

exports.chat = async (req, res) => {
  try {
    const { message, history = [] } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Message is required' });
    }

    const groqKey = (process.env.GROQ_API_KEY || '').trim();
    const geminiKey = (process.env.GEMINI_API_KEY || '').trim();

    if (!groqKey && !geminiKey) {
      return res.json({
        configured: false,
        reply:
          'AI API key is not configured yet. Please add GROQ_API_KEY or GEMINI_API_KEY to your .env file and restart the server.'
      });
    }

    const userContext = await buildUserContext(req.user);

    const systemInstruction = [
      'You are Mindwell Companion, a calm, empathetic, evidence-informed wellbeing support assistant.',
      'Use the user context below to personalize your guidance to their current focus area, screening results, and wellness plan.',
      'Guidelines:',
      '- Keep responses warm, concise, practical, and easy to read (short paragraphs or bullet points).',
      '- Never diagnose a mental health condition or prescribe medication.',
      '- If the user expresses suicidal thoughts, self-harm, or immediate crisis, gently encourage them to reach out to emergency services or a crisis helpline (such as 988 in the US/Canada or local crisis support) right away.',
      '',
      'User Context:',
      userContext
    ].join('\n');

    const recentHistory = Array.isArray(history) ? history.slice(-10) : [];

    // Use Groq directly when GROQ_API_KEY is configured
    if (groqKey) {
      const reply = await callGroq(groqKey, systemInstruction, recentHistory, message);
      return res.json({ configured: true, provider: 'groq', reply });
    }

    const contents = recentHistory
      .filter((m) => m && m.text)
      .map((m) => ({
        role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(m.text) }]
      }));

    contents.push({
      role: 'user',
      parts: [{ text: String(message).trim() }]
    });

    const reply = await callGemini(geminiKey, systemInstruction, contents);
    return res.json({ configured: true, provider: 'gemini', reply });
  } catch (err) {
    console.error('AI Coach error:', err?.response?.data || err.message);
    const apiMessage = err?.response?.data?.error?.message;
    return res.status(502).json({
      message: apiMessage || 'Unable to reach AI provider right now. Please check your API key and try again.'
    });
  }
};

exports.getSessions = (req, res) => res.json({ sessions: [] });
exports.getSession = (req, res) => res.json({ session: null });
exports.createSession = (req, res) => res.json({ session: null });
