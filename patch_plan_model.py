import re

with open('models/WellnessPlan.js', 'r') as f:
    content = f.read()

old_schema = """  duration: { type: Number, required: true }, // usually 15 or 30 days
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date },
  
  status: { type: String, enum: ['ACTIVE', 'COMPLETED', 'PAUSED', 'ABANDONED'], default: 'ACTIVE' },"""

new_schema = """  duration: { type: Number, required: true }, // usually 15 or 30 days
  startDate: { type: Date },
  endDate: { type: Date },
  approvedAt: { type: Date },
  
  status: { type: String, enum: ['DRAFT', 'ACTIVE', 'COMPLETED', 'PAUSED', 'ABANDONED'], default: 'DRAFT' },"""

content = content.replace(old_schema, new_schema)

with open('models/WellnessPlan.js', 'w') as f:
    f.write(content)
