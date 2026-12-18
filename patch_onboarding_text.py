import re

with open('src/pages/therapist/TherapistOnboarding.jsx', 'r') as f:
    content = f.read()

old_pro = """<li className="flex items-center gap-2 text-sm"><Check size={16} className="text-white"/> Unlimited clients</li>"""
new_pro = """<li className="flex items-center gap-2 text-sm"><Check size={16} className="text-white"/> Up to 25 clients</li>"""

content = content.replace(old_pro, new_pro)

with open('src/pages/therapist/TherapistOnboarding.jsx', 'w') as f:
    f.write(content)
