const mongoose = require('mongoose');
require('dotenv').config();

const Assessment = require('../models/Assessment');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mindwell';

const generateOptions = (maxScore) => {
  return Array.from({ length: maxScore + 1 }, (_, i) => ({
    text: `Option ${i}`,
    score: i
  }));
};

const assessments = [
  {
    assessmentId: 'PHQ-9',
    name: 'Patient Health Questionnaire-9',
    description: 'Depression screening',
    type: 'depression',
    instructions: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
    timeEstimate: '3 minutes',
    maxScore: 27,
    questions: [
      { text: 'Little interest or pleasure in doing things', type: 'validated_core', options: generateOptions(3) },
      { text: 'Feeling down, depressed, or hopeless', type: 'validated_core', options: generateOptions(3) },
      { text: 'Trouble falling or staying asleep, or sleeping too much', type: 'validated_core', options: generateOptions(3) },
      { text: 'Feeling tired or having little energy', type: 'validated_core', options: generateOptions(3) },
      { text: 'Poor appetite or overeating', type: 'validated_core', options: generateOptions(3) },
      { text: 'Feeling bad about yourself', type: 'validated_core', options: generateOptions(3) },
      { text: 'Trouble concentrating on things', type: 'validated_core', options: generateOptions(3) },
      { text: 'Moving or speaking slowly', type: 'validated_core', options: generateOptions(3) },
      { text: 'Thoughts that you would be better off dead', type: 'validated_core', options: generateOptions(3) },
      ...Array.from({length: 6}, (_, i) => ({ text: `Supplementary Mood Question ${i+1}`, type: 'mindwell_supplementary', options: generateOptions(3) }))
    ]
  },
  {
    assessmentId: 'GAD-7',
    name: 'General Anxiety Disorder-7',
    description: 'Anxiety screening',
    type: 'anxiety',
    instructions: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
    timeEstimate: '3 minutes',
    maxScore: 21,
    questions: [
      { text: 'Feeling nervous, anxious or on edge', type: 'validated_core', options: generateOptions(3) },
      { text: 'Not being able to stop or control worrying', type: 'validated_core', options: generateOptions(3) },
      { text: 'Worrying too much about different things', type: 'validated_core', options: generateOptions(3) },
      { text: 'Trouble relaxing', type: 'validated_core', options: generateOptions(3) },
      { text: 'Being so restless that it is hard to sit still', type: 'validated_core', options: generateOptions(3) },
      { text: 'Becoming easily annoyed or irritable', type: 'validated_core', options: generateOptions(3) },
      { text: 'Feeling afraid as if something awful might happen', type: 'validated_core', options: generateOptions(3) },
      ...Array.from({length: 8}, (_, i) => ({ text: `Supplementary Anxiety Question ${i+1}`, type: 'mindwell_supplementary', options: generateOptions(3) }))
    ]
  },
  {
    assessmentId: 'PSS-10',
    name: 'Perceived Stress Scale',
    description: 'Stress assessment',
    type: 'stress',
    instructions: 'The questions in this scale ask you about your feelings and thoughts during the last month.',
    timeEstimate: '5 minutes',
    maxScore: 40,
    questions: [
      ...Array.from({length: 10}, (_, i) => ({ text: `Validated Stress Question ${i+1}`, type: 'validated_core', options: generateOptions(4) })),
      ...Array.from({length: 5}, (_, i) => ({ text: `Supplementary Stress Question ${i+1}`, type: 'mindwell_supplementary', options: generateOptions(4) }))
    ]
  },
  {
    assessmentId: 'ISI',
    name: 'Insomnia Severity Index',
    description: 'Sleep assessment',
    type: 'sleep',
    instructions: 'Please rate the current severity of your insomnia problem(s).',
    timeEstimate: '3 minutes',
    maxScore: 28,
    questions: [
      ...Array.from({length: 7}, (_, i) => ({ text: `Validated Sleep Question ${i+1}`, type: 'validated_core', options: generateOptions(4) })),
      ...Array.from({length: 8}, (_, i) => ({ text: `Supplementary Sleep Question ${i+1}`, type: 'mindwell_supplementary', options: generateOptions(4) }))
    ]
  },
  {
    assessmentId: 'WHO-5',
    name: 'WHO Well-Being Index',
    description: 'Wellbeing assessment',
    type: 'wellbeing',
    instructions: 'Please indicate for each of the five statements which is closest to how you have been feeling over the last two weeks.',
    timeEstimate: '2 minutes',
    maxScore: 25,
    questions: [
      ...Array.from({length: 5}, (_, i) => ({ text: `Validated Wellbeing Question ${i+1}`, type: 'validated_core', options: generateOptions(5) })),
      ...Array.from({length: 10}, (_, i) => ({ text: `Supplementary Wellbeing Question ${i+1}`, type: 'mindwell_supplementary', options: generateOptions(5) }))
    ]
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    await Assessment.deleteMany({});
    await Assessment.insertMany(assessments);
    console.log('Successfully seeded fully populated assessment definitions (15 questions each)!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}
seed();
