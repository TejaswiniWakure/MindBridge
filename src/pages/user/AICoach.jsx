import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, ShieldAlert, Loader2 } from 'lucide-react';
import { aiCoachAPI } from '../../api/endpoints';
import { useToast } from '../../components/ui/Toast';

export const AICoach = () => {
  const { addToast } = useToast();
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      text: 'Hello. I have the context of your current focus area and active wellness plan. How can I support you today?'
    }
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = async (overrideText) => {
    const textToSend = (overrideText ?? input).trim();
    if (!textToSend || sending) return;

    const userMsg = { id: Date.now(), role: 'user', text: textToSend };
    const historySnapshot = messages.slice(-10).map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) setInput('');
    setSending(true);

    try {
      const { data } = await aiCoachAPI.chat({
        message: textToSend,
        history: historySnapshot
      });

      const replyText =
        data?.reply ||
        "I'm here to help you reflect on your plan and wellbeing. Could you share a bit more about what's on your mind?";

      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, role: 'assistant', text: replyText }
      ]);
    } catch (err) {
      const errMsg =
        err?.response?.data?.message ||
        'Could not reach the AI Companion right now. Please check your Gemini API configuration.';
      addToast(errMsg, 'error');
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          text: errMsg
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  const quickActions = [
    'Help me reflect on today',
    "Explain today's activity",
    "I'm feeling overwhelmed",
    'Help me choose a resource'
  ];

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-6.5rem)] flex flex-col animate-in fade-in duration-500 font-sans pt-2">
      <div className="mb-4 flex items-center justify-between border-b border-[#DCE7F2] pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight flex items-center gap-2.5">
            <Bot size={22} className="text-[#1E3A5F]" /> AI Companion
          </h1>
          <p className="text-[#475569] text-sm mt-0.5">
            Context-aware support connected to your goals, assessments, and wellness plan.
          </p>
        </div>
      </div>

      <div className="flex-1 bg-white border border-[#DCE7F2] rounded-2xl flex flex-col overflow-hidden shadow-sm">
        {/* Header Disclaimer */}
        <div className="bg-[#F4F8FB] border-b border-[#DCE7F2] px-5 py-2.5 flex items-center gap-2.5">
          <ShieldAlert className="text-[#64748B] shrink-0 w-4 h-4" />
          <p className="text-[11px] font-medium text-[#64748B]">
            Uses your plan context for guidance only — not for medical diagnosis or crisis emergencies.
          </p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-5">
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  m.role === 'assistant'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-[#EAF2FA] border border-[#DCE7F2] text-[#0F172A]'
                }`}
              >
                {m.role === 'assistant' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              <div
                className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#EAF2FA] text-[#0F172A] rounded-tr-sm font-medium'
                    : 'bg-[#FAFCFF] border border-[#DCE7F2] text-[#0F172A] rounded-tl-sm'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#0F172A] text-white flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="rounded-2xl rounded-tl-sm px-4 py-3 bg-[#FAFCFF] border border-[#DCE7F2] text-sm text-[#475569] flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#1E3A5F]" />
                Thinking...
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggested Prompts + Input */}
        <div className="p-4 bg-[#FAFCFF] border-t border-[#DCE7F2] space-y-3">
          {messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5">
              {quickActions.map((action) => (
                <button
                  key={action}
                  type="button"
                  disabled={sending}
                  onClick={() => handleSend(action)}
                  className="bg-white border border-[#DCE7F2] text-[#475569] font-medium px-3 py-1.5 rounded-lg hover:border-[#1E3A5F] hover:text-[#0F172A] transition-colors text-xs disabled:opacity-50"
                >
                  {action}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              disabled={sending}
              placeholder="Message your AI Companion..."
              className="flex-1 bg-white border border-[#DCE7F2] rounded-xl px-4 py-3 focus:outline-none focus:border-[#1E3A5F] transition-colors text-sm text-[#0F172A] disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={sending || !input.trim()}
              className="w-11 h-11 bg-[#0F172A] text-white rounded-xl flex items-center justify-center hover:bg-[#1E3A5F] transition-colors shrink-0 disabled:opacity-50"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
