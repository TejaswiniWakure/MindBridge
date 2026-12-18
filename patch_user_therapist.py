import re

with open('models/User.js', 'r') as f:
    content = f.read()

old_tp = """  therapistProfile: {
    bio: String,
    specialties: [{ type: String }],
    hourlyRate: Number,
    yearsExperience: Number,
    isCompleted: { type: Boolean, default: false }
  },"""

new_tp = """  therapistProfile: {
    bio: String,
    specialties: [{ type: String }],
    hourlyRate: Number,
    yearsExperience: Number,
    isCompleted: { type: Boolean, default: false },
    verificationStatus: { type: String, enum: ['INCOMPLETE', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED'], default: 'INCOMPLETE' },
    qualifications: String,
    sessionType: String,
    sessionDuration: String
  },"""

content = content.replace(old_tp, new_tp)

with open('models/User.js', 'w') as f:
    f.write(content)
