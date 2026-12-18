import re

with open('services/wellnessPlan.service.js', 'r') as f:
    content = f.read()

# We need to explicitly set status: 'DRAFT' when creating.
old_create = """  const newPlan = await WellnessPlan.create({
    userId,
    primaryDomain,
    secondaryDomains: userPersonalization.secondaryDomains,
    duration: 15,
    phases,"""

new_create = """  const newPlan = await WellnessPlan.create({
    userId,
    primaryDomain,
    secondaryDomains: userPersonalization.secondaryDomains,
    duration: 15,
    status: 'DRAFT',
    phases,"""

content = content.replace(old_create, new_create)

# Also update the type enum from 'READING' and 'REFLECTION' to the ones allowed in the model
# The model allows: ['ACTIVITY', 'JOURNAL', 'AUDIO', 'VIDEO', 'READ', 'ASSESSMENT']
content = content.replace("type: 'READING'", "type: 'READ'")
content = content.replace("type: 'REFLECTION'", "type: 'JOURNAL'")

with open('services/wellnessPlan.service.js', 'w') as f:
    f.write(content)
