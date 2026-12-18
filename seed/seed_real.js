const mongoose = require('mongoose');
require('dotenv').config();

const Assessment = require('../models/Assessment');
const definitions = require('./assessmentDefinitions');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mindwell';

const suppQuestionText = {
  depression: [
    "How often have you felt overwhelmed by daily tasks?",
    "How often have you avoided social interactions?",
    "How often have you experienced sudden changes in appetite?",
    "How often have you felt physically exhausted without physical exertion?",
    "How often have you found it difficult to motivate yourself to get out of bed?",
    "How often have you felt disconnected from your friends or family?",
    "How often have you neglected your personal care or hygiene?",
    "How often have you felt that things will never get better?"
  ],
  anxiety: [
    "How often have you experienced a racing heart or shallow breathing?",
    "How often have you had difficulty falling asleep due to racing thoughts?",
    "How often have you felt the need to avoid certain situations out of fear?",
    "How often have you felt physically tense or had muscle aches from worry?",
    "How often have you had trouble concentrating because of intrusive thoughts?",
    "How often have you felt a sudden sense of panic or doom?",
    "How often have you worried excessively about your health?",
    "How often have you sought constant reassurance from others?"
  ],
  stress: [
    "How often have you felt completely overwhelmed by your schedule?",
    "How often have you experienced stress-related headaches or physical tension?",
    "How often have you skipped meals or eaten poorly due to feeling busy?",
    "How often have you snapped at someone because you were feeling pressured?",
    "How often have you felt that you have no time for yourself?",
    "How often have you had trouble unwinding at the end of the day?",
    "How often have you felt like you are constantly rushing?",
    "How often have you worried about meeting expectations?"
  ],
  sleep: [
    "How often have you woken up feeling unrefreshed?",
    "How often have you relied on caffeine to stay awake during the day?",
    "How often have you had disturbing dreams or nightmares?",
    "How often have you felt sleepy while driving or during important tasks?",
    "How often have you taken naps during the day to catch up on sleep?",
    "How often have you struggled to get out of bed in the morning?",
    "How often have you felt that your sleep environment was uncomfortable?",
    "How often have you used medication or supplements to help you sleep?"
  ],
  digital_stress: [
    "How often have you felt a fear of missing out (FOMO) when not online?",
    "How often have you checked your phone immediately upon waking up?",
    "How often have you felt overwhelmed by the amount of information you consume online?",
    "How often have you experienced eye strain or headaches from screen time?",
    "How often have you felt that your digital devices distract you from being present?",
    "How often have you tried to limit your screen time but failed?",
    "How often have you felt anxious when you had no internet connection?",
    "How often have you used digital devices to escape from negative feelings?"
  ]
};

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    await Assessment.deleteMany({});
    
    const newDefs = definitions.map(def => {
      if (def.assessmentId === 'SLEEP') def.assessmentId = 'ISI';
      if (def.assessmentId === 'DIGITAL') def.assessmentId = 'WHO-5';
      
      const coreQuestions = def.questions.map(q => ({
        ...q,
        type: 'validated_core'
      }));

      const suppCount = Math.max(15 - coreQuestions.length, 5); 
      const suppTexts = suppQuestionText[def.type] || suppQuestionText['stress'];
      
      const suppQuestions = Array.from({length: suppCount + 3}, (_, i) => ({
        text: suppTexts[i % suppTexts.length],
        type: 'mindwell_supplementary',
        options: coreQuestions[0].options, 
        riskFlags: []
      }));

      def.questions = [...coreQuestions, ...suppQuestions];
      return def;
    });

    await Assessment.insertMany(newDefs);
    console.log('Successfully seeded REAL assessment definitions with REAL supplementary text!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
seed();
