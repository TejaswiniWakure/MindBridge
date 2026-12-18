const UserPersonalization = require('../models/UserPersonalization');
const AssessmentResult = require('../models/AssessmentResult');
const User = require('../models/User');
const WellnessDiscovery = require('../models/WellnessDiscovery');
const CheckIn = require('../models/CheckIn');

exports.generatePersonalization = async (userId) => {
  // 1. Fetch User Goals
  const user = await User.findById(userId);
  const goals = user.goals || [];

  // 2. Fetch Discovery Answers
  const discovery = await WellnessDiscovery.find({ userId });
  
  // 3. Fetch Assessment Results
  const results = await AssessmentResult.find({ user: userId }).sort({ createdAt: -1 });
  const latestResults = {};
  results.forEach(r => {
    if (!latestResults[r.assessmentId]) latestResults[r.assessmentId] = r;
  });

  // 4. Fetch Recent Check-ins (last 7 days)
  const recentCheckIns = await CheckIn.find({ user: userId }).sort({ createdAt: -1 }).limit(7);

  // Domains to score
  const domains = ['stress', 'mood', 'anxiety', 'sleep', 'general_wellbeing'];
  const domainScores = {
    stress: 0, mood: 0, anxiety: 0, sleep: 0, general_wellbeing: 0
  };

  // --- SCORING LOGIC ---

  // A. Goal Relevance (+20 points per relevant goal)
  const goalMap = {
     'Stress': 'stress', 'Anxiety': 'anxiety', 'Low mood': 'mood', 'Sleep': 'sleep'
  };
  goals.forEach(g => {
     const dom = goalMap[g];
     if (dom) domainScores[dom] += 20;
     domainScores.general_wellbeing += 5; 
  });

  // B. Discovery Relevance (Map answers to domains, roughly +10 points for high severity)
  discovery.forEach(d => {
     if (d.responseValue > 1) { // Example: 0, 1, 2, 3 where 2,3 are high frequency
         if (d.questionId === 'q_mood') domainScores.mood += 10;
         if (d.questionId === 'q_anxiety') domainScores.anxiety += 10;
         if (d.questionId === 'q_stress') domainScores.stress += 10;
         if (d.questionId === 'q_sleep') domainScores.sleep += 10;
     }
  });

  // C. Assessment Domain Signal (Normalized to +30 max points per domain)
  const sources = [];
  const addAssesmentScore = (domain, rawScore, maxScore, resultObj) => {
    const normalized = (rawScore / maxScore) * 30;
    domainScores[domain] += normalized;
    sources.push({ assessmentId: resultObj.assessmentId, resultId: resultObj._id });
  };

  if (latestResults['PHQ-9']) addAssesmentScore('mood', latestResults['PHQ-9'].totalScore, 27, latestResults['PHQ-9']);
  if (latestResults['GAD-7']) addAssesmentScore('anxiety', latestResults['GAD-7'].totalScore, 21, latestResults['GAD-7']);
  if (latestResults['PSS-10']) addAssesmentScore('stress', latestResults['PSS-10'].totalScore, 40, latestResults['PSS-10']);
  if (latestResults['ISI']) addAssesmentScore('sleep', latestResults['ISI'].totalScore, 28, latestResults['ISI']);
  if (latestResults['WHO-5']) addAssesmentScore('general_wellbeing', 25 - latestResults['WHO-5'].totalScore, 25, latestResults['WHO-5']);

  // D. Recent Check-in Pattern (+15 max points based on poor recent averages)
  if (recentCheckIns.length > 0) {
     let stressAvg = 0, moodAvg = 0, sleepAvg = 0;
     recentCheckIns.forEach(c => {
         stressAvg += c.scores.stress; // 1-5, higher = more stress
         // assuming mood 1 is bad, 5 is good -> invert to 5-score for "needs focus"
         moodAvg += (6 - c.scores.mood); 
         sleepAvg += (6 - c.scores.sleep);
     });
     stressAvg /= recentCheckIns.length;
     moodAvg /= recentCheckIns.length;
     sleepAvg /= recentCheckIns.length;

     // Add up to 15 points
     domainScores.stress += (stressAvg / 5) * 15;
     domainScores.mood += (moodAvg / 5) * 15;
     domainScores.sleep += (sleepAvg / 5) * 15;
  }

  // Map to array and sort
  const scoredArray = domains.map(domain => ({
     domain, 
     score: domainScores[domain]
  })).sort((a, b) => b.score - a.score);

  if (scoredArray[0].score === 0) {
      scoredArray[0].domain = 'general_wellbeing'; // Fallback
  }

  const totalScore = scoredArray.reduce((sum, d) => sum + d.score, 0) || 1;
  const priorityAreas = scoredArray.map((d, index) => {
    let priority = 'low';
    if (index === 0 || d.score > 40) priority = 'high';
    else if (d.score > 20) priority = 'moderate';
    
    return {
      domain: d.domain,
      priority,
      weight: Math.round((d.score / totalScore) * 100),
      reason: `Derived from your goals, discovery context, and assessment results.`
    };
  });

  const primaryDomain = priorityAreas[0].domain;
  const secondaryDomains = priorityAreas.slice(1, 3).map(p => p.domain); // Top 2 supporting
  const recommendedDomains = [primaryDomain, ...secondaryDomains];

  let personalization = await UserPersonalization.findOne({ userId });
  if (personalization) {
    personalization.primaryDomain = primaryDomain;
    personalization.secondaryDomains = secondaryDomains;
    personalization.priorityAreas = priorityAreas;
    personalization.assessmentSources = sources;
    personalization.recommendedDomains = recommendedDomains;
    personalization.version += 1;
    personalization.generatedAt = Date.now();
    await personalization.save();
  } else {
    personalization = await UserPersonalization.create({
      userId,
      primaryDomain,
      secondaryDomains,
      priorityAreas,
      assessmentSources: sources,
      recommendedDomains
    });
  }

  return personalization;
};
