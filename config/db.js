const mysql = require('mysql2/promise');

let pool = null;

const TABLES = [
  {
    name: 'users',
    extraCols: `
      email VARCHAR(255),
      role VARCHAR(32) DEFAULT 'user',
      INDEX idx_users_email (email),
      INDEX idx_users_role (role)
    `
  },
  {
    name: 'assessments',
    extraCols: `
      assessmentId VARCHAR(64),
      INDEX idx_assessments_code (assessmentId)
    `
  },
  {
    name: 'assessment_results',
    extraCols: `
      userId VARCHAR(64),
      assessmentId VARCHAR(64),
      INDEX idx_ar_user (userId),
      INDEX idx_ar_code (assessmentId)
    `
  },
  {
    name: 'assessment_attempts',
    extraCols: `
      userId VARCHAR(64),
      assessmentId VARCHAR(64),
      status VARCHAR(32),
      INDEX idx_aa_user (userId)
    `
  },
  {
    name: 'assessment_responses',
    extraCols: `
      userId VARCHAR(64),
      attemptId VARCHAR(64),
      questionId VARCHAR(64),
      INDEX idx_aresp_attempt (attemptId)
    `
  },
  {
    name: 'wellness_plans',
    extraCols: `
      userId VARCHAR(64),
      status VARCHAR(32),
      INDEX idx_wp_user (userId),
      INDEX idx_wp_status (status)
    `
  },
  {
    name: 'resources',
    extraCols: `
      type VARCHAR(32),
      active TINYINT(1) DEFAULT 1
    `
  },
  {
    name: 'bookings',
    extraCols: `
      userId VARCHAR(64),
      therapistId VARCHAR(64),
      dateStr VARCHAR(20),
      status VARCHAR(32),
      INDEX idx_b_user (userId),
      INDEX idx_b_therapist (therapistId),
      INDEX idx_b_date (dateStr)
    `
  },
  {
    name: 'messages',
    extraCols: `
      senderId VARCHAR(64),
      receiverId VARCHAR(64),
      conversationId VARCHAR(128),
      INDEX idx_msg_conv (conversationId)
    `
  },
  {
    name: 'notifications',
    extraCols: `
      userId VARCHAR(64),
      isRead TINYINT(1) DEFAULT 0,
      INDEX idx_notif_user (userId)
    `
  },
  {
    name: 'therapist_profiles',
    extraCols: `
      userId VARCHAR(64),
      verificationStatus VARCHAR(48),
      INDEX idx_tp_user (userId)
    `
  },
  {
    name: 'therapist_documents',
    extraCols: `
      therapistId VARCHAR(64),
      INDEX idx_td_therapist (therapistId)
    `
  },
  {
    name: 'therapist_clients',
    extraCols: `
      therapistId VARCHAR(64),
      clientId VARCHAR(64),
      INDEX idx_tc_pair (therapistId, clientId)
    `
  },
  {
    name: 'user_personalizations',
    extraCols: `
      userId VARCHAR(64),
      INDEX idx_up_user (userId)
    `
  },
  {
    name: 'user_profiles',
    extraCols: `
      userId VARCHAR(64),
      INDEX idx_uprof_user (userId)
    `
  },
  {
    name: 'wellness_discoveries',
    extraCols: `
      userId VARCHAR(64),
      questionId VARCHAR(64),
      INDEX idx_wd_user (userId)
    `
  },
  {
    name: 'check_ins',
    extraCols: `
      userId VARCHAR(64),
      INDEX idx_ci_user (userId)
    `
  },
  {
    name: 'habit_logs',
    extraCols: `
      userId VARCHAR(64),
      INDEX idx_hl_user (userId)
    `
  },
  {
    name: 'journal_entries',
    extraCols: `
      userId VARCHAR(64),
      INDEX idx_je_user (userId)
    `
  },
  {
    name: 'triage_responses',
    extraCols: `
      userId VARCHAR(64),
      INDEX idx_tr_user (userId)
    `
  },
  {
    name: 'crisis_events',
    extraCols: `
      userId VARCHAR(64),
      status VARCHAR(32),
      INDEX idx_ce_user (userId)
    `
  },
  {
    name: 'support_circle_members',
    extraCols: `
      userId VARCHAR(64),
      status VARCHAR(32),
      INDEX idx_scm_user (userId)
    `
  },
  {
    name: 'support_circle_activities',
    extraCols: `
      userId VARCHAR(64),
      memberId VARCHAR(64),
      type VARCHAR(48),
      INDEX idx_sca_user (userId)
    `
  }
];

function getPool() {
  if (!pool) {
    const useSsl = process.env.MYSQL_SSL === 'true';
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: Number(process.env.MYSQL_PORT || 3307),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
      database: process.env.MYSQL_DATABASE || 'mindwell',
      ssl: useSsl ? { minVersion: 'TLSv1.2', rejectUnauthorized: false } : undefined,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
  }
  return pool;
}

async function initSchema(dbPool) {
  for (const t of TABLES) {
    const sql = `
      CREATE TABLE IF NOT EXISTS \`${t.name}\` (
        id VARCHAR(64) PRIMARY KEY,
        ${t.extraCols ? t.extraCols + ',' : ''}
        data LONGTEXT NOT NULL,
        createdAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
        updatedAt DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `;
    await dbPool.query(sql);
  }
}

async function seedDefaults() {
  try {
    const Assessment = require('../models/Assessment');
    const Resource = require('../models/Resource');

    const existingAssessments = await Assessment.countDocuments();
    if (existingAssessments === 0) {
      const freqOptions = [
        { text: 'Not at all', score: 0 },
        { text: 'Several days', score: 1 },
        { text: 'More than half the days', score: 2 },
        { text: 'Nearly every day', score: 3 }
      ];
      const pssOptions = [
        { text: 'Never', score: 0 },
        { text: 'Almost never', score: 1 },
        { text: 'Sometimes', score: 2 },
        { text: 'Fairly often', score: 3 },
        { text: 'Very often', score: 4 }
      ];
      const isiOptions = [
        { text: 'None', score: 0 },
        { text: 'Mild', score: 1 },
        { text: 'Moderate', score: 2 },
        { text: 'Severe', score: 3 },
        { text: 'Very severe', score: 4 }
      ];
      const whoOptions = [
        { text: 'At no time', score: 0 },
        { text: 'Some of the time', score: 1 },
        { text: 'Less than half of the time', score: 2 },
        { text: 'More than half of the time', score: 3 },
        { text: 'Most of the time', score: 4 },
        { text: 'All of the time', score: 5 }
      ];

      await Assessment.insertMany([
        {
          assessmentId: 'PHQ-9',
          name: 'PHQ-9 Depression Screening',
          description: 'Monitors mood, motivation, and emotional wellbeing over the last two weeks.',
          type: 'screening',
          instructions: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
          timeEstimate: '3-4 mins',
          maxScore: 27,
          questions: [
            'Little interest or pleasure in doing things',
            'Feeling down, depressed, or hopeless',
            'Trouble falling or staying asleep, or sleeping too much',
            'Feeling tired or having little energy',
            'Poor appetite or overeating',
            'Feeling bad about yourself — or that you are a failure',
            'Trouble concentrating on things',
            'Moving or speaking slowly, or being fidgety/restless',
            'Thoughts that you would be better off dead or hurting yourself'
          ].map((text) => ({ text, type: 'validated_core', options: freqOptions }))
        },
        {
          assessmentId: 'GAD-7',
          name: 'GAD-7 Anxiety Screening',
          description: 'Assesses generalized worry, restlessness, and tension over the past two weeks.',
          type: 'screening',
          instructions: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
          timeEstimate: '2-3 mins',
          maxScore: 21,
          questions: [
            'Feeling nervous, anxious, or on edge',
            'Not being able to stop or control worrying',
            'Worrying too much about different things',
            'Trouble relaxing',
            'Being so restless that it is hard to sit still',
            'Becoming easily annoyed or irritable',
            'Feeling afraid as if something awful might happen'
          ].map((text) => ({ text, type: 'validated_core', options: freqOptions }))
        },
        {
          assessmentId: 'PSS-10',
          name: 'PSS-10 Perceived Stress Scale',
          description: 'Measures how unpredictable, uncontrollable, and overloaded your life feels.',
          type: 'screening',
          instructions: 'In the last month, how often have you felt or thought the following?',
          timeEstimate: '3-5 mins',
          maxScore: 40,
          questions: [
            'Been upset because of something that happened unexpectedly?',
            'Felt that you were unable to control the important things in your life?',
            'Felt nervous and stressed?',
            'Felt confident about your ability to handle personal problems?',
            'Felt that things were going your way?',
            'Found that you could not cope with all the things you had to do?',
            'Been able to control irritations in your life?',
            'Felt that you were on top of things?',
            'Been angered because of things outside your control?',
            'Felt difficulties were piling up so high you could not overcome them?'
          ].map((text) => ({ text, type: 'validated_core', options: pssOptions }))
        },
        {
          assessmentId: 'ISI',
          name: 'Insomnia Severity Index (ISI)',
          description: 'Evaluates sleep onset, sleep maintenance, and daytime fatigue.',
          type: 'screening',
          instructions: 'Rate the current severity of your sleep difficulties over the past 2 weeks.',
          timeEstimate: '2-3 mins',
          maxScore: 28,
          questions: [
            'Difficulty falling asleep',
            'Difficulty staying asleep',
            'Problems waking up too early',
            'How dissatisfied are you with your current sleep pattern?',
            'How noticeable to others is your sleep problem?',
            'How worried/distressed are you about your current sleep problem?',
            'To what extent does your sleep problem interfere with daily functioning?'
          ].map((text) => ({ text, type: 'validated_core', options: isiOptions }))
        },
        {
          assessmentId: 'WHO-5',
          name: 'WHO-5 Well-Being Index',
          description: 'Short reflection on your general mood, vitality, and positive engagement.',
          type: 'screening',
          instructions: 'Over the last 2 weeks, how often have the following statements applied to you?',
          timeEstimate: '2 mins',
          maxScore: 25,
          questions: [
            'I have felt cheerful and in good spirits',
            'I have felt calm and relaxed',
            'I have felt active and vigorous',
            'I woke up feeling fresh and rested',
            'My daily life has been filled with things that interest me'
          ].map((text) => ({ text, type: 'validated_core', options: whoOptions }))
        }
      ]);
    }

    const existingResources = await Resource.countDocuments();
    if (existingResources === 0) {
      await Resource.insertMany([
        {
          title: 'Box Breathing Relaxation Exercise',
          description: 'Equal-ratio 4-4-4-4 paced breathing to settle nervous system activation.',
          type: 'AUDIO',
          domains: ['stress', 'anxiety', 'general_wellbeing'],
          duration: '10 min',
          active: true
        },
        {
          title: 'Scheduled Worry & Thought Grounding',
          description: 'Set aside a bounded daily worry window to reduce repetitive overthinking.',
          type: 'READ',
          domains: ['anxiety', 'stress'],
          duration: '8 min',
          active: true
        },
        {
          title: 'Evening Wind-Down & Sleep Hygiene',
          description: 'Prepare your environment and settle mental chatter before sleep.',
          type: 'ACTIVITY',
          domains: ['sleep', 'stress'],
          duration: '10 min',
          active: true
        },
        {
          title: 'Gratitude & Emotional Check-In',
          description: 'Notice daily mood shifts and anchor three supportive moments.',
          type: 'JOURNAL',
          domains: ['mood', 'general_wellbeing'],
          duration: '8 min',
          active: true
        }
      ]);
    }
  } catch (err) {
    console.warn('MySQL seedDefaults notice:', err.message);
  }
}

const connectDB = async () => {
  try {
    const host = process.env.MYSQL_HOST || '127.0.0.1';
    const port = Number(process.env.MYSQL_PORT || 3307);
    const user = process.env.MYSQL_USER || 'root';
    const password = process.env.MYSQL_PASSWORD || '';
    const database = process.env.MYSQL_DATABASE || 'mindwell';
    const useSsl = process.env.MYSQL_SSL === 'true';

    // Ensure target database exists before opening pool (ignore if managed DB user only has access to pre-created DB)
    try {
      const bootstrapConn = await mysql.createConnection({
        host,
        port,
        user,
        password,
        ssl: useSsl ? { minVersion: 'TLSv1.2', rejectUnauthorized: false } : undefined
      });
      await bootstrapConn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
      await bootstrapConn.end();
    } catch (bootstrapErr) {
      console.warn('Database bootstrap note (continuing to pool):', bootstrapErr.message);
    }

    const dbPool = getPool();
    await initSchema(dbPool);
    await seedDefaults();

    console.log(`MySQL Connected: ${host}:${port}/${database}`);
  } catch (error) {
    console.error(`MySQL Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
module.exports.getPool = getPool;
