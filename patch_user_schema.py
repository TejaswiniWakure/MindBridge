import re

with open('models/User.js', 'r') as f:
    content = f.read()

new_fields = """
  // Therapist Specific Data
  subscription: {
    plan: { type: String, enum: ['none', 'basic', 'pro', 'elite'], default: 'none' },
    status: { type: String, enum: ['inactive', 'active', 'cancelled'], default: 'inactive' }
  },
  therapistProfile: {
    bio: String,
    specialties: [{ type: String }],
    hourlyRate: Number,
    yearsExperience: Number,
    isCompleted: { type: Boolean, default: false }
  },
"""

content = content.replace("  accountStatus: {", new_fields + "  accountStatus: {")

with open('models/User.js', 'w') as f:
    f.write(content)
