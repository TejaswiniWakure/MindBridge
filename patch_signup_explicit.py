import re

with open('src/pages/public/Signup.jsx', 'r') as f:
    content = f.read()

old_nav = "else if (data.user?.role === 'therapist') navigate('/therapist/dashboard');"
new_nav = "else if (data.user?.role === 'therapist') navigate('/therapist/onboarding');"

content = content.replace(old_nav, new_nav)

with open('src/pages/public/Signup.jsx', 'w') as f:
    f.write(content)
