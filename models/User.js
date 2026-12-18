const bcrypt = require('bcrypt');
const { createModel } = require('../utils/mysqlModel');

const User = createModel('users', {
  modelName: 'User',
  defaults: () => ({
    role: 'user',
    onboardingStatus: 'NOT_STARTED',
    profileCompleted: false,
    goalsCompleted: false,
    discoveryCompleted: false,
    safetyCheckCompleted: false,
    assessmentCompleted: false,
    personalizationCompleted: false,
    wellnessPlanGenerated: false,
    subscription: {
      plan: 'none',
      status: 'inactive'
    },
    therapistProfile: {
      bio: '',
      specialties: [],
      isCompleted: false,
      verificationStatus: 'INCOMPLETE',
      availability: {
        workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        startTime: '09:00',
        endTime: '17:00',
        breakStart: '13:00',
        breakEnd: '14:00',
        sessionDuration: 45,
        sessionTypes: ['Online', 'In-person'],
        blockedDates: []
      }
    },
    accountStatus: 'active',
    riskStatus: 'low',
    goals: [],
    preferredContent: [],
    assignedAssessments: [],
    completedAssessments: []
  }),
  refs: {
    assignedTherapist: 'User'
  },
  extractColumns: (doc) => ({
    email: doc.email || null,
    role: doc.role || 'user'
  }),
  preSave: async (doc) => {
    if (doc.password && doc.isModified('password') && !String(doc.password).startsWith('$2')) {
      doc.password = await bcrypt.hash(doc.password, 10);
    }
  },
  methods: {
    async comparePassword(candidate) {
      if (!this.password) return false;
      return await bcrypt.compare(candidate, this.password);
    }
  }
});

module.exports = User;
