import re

with open('controllers/professionalController.js', 'r') as f:
    content = f.read()

old_find = "const pros = await User.find({ role: 'therapist' }).select('name role specialties');"
new_find = "const pros = await User.find({ role: 'therapist', 'subscription.status': 'active', 'therapistProfile.isCompleted': true }).select('name role therapistProfile');"

content = content.replace(old_find, new_find)

with open('controllers/professionalController.js', 'w') as f:
    f.write(content)
