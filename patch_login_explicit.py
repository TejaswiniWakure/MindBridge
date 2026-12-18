import re

with open('src/pages/public/Login.jsx', 'r') as f:
    content = f.read()

old_nav = "else if (user?.role === 'therapist') navigate('/therapist/dashboard');"
new_nav = "else if (user?.role === 'therapist') navigate(user.subscription?.status === 'active' && user.therapistProfile?.isCompleted ? '/therapist/dashboard' : '/therapist/onboarding');"

content = content.replace(old_nav, new_nav)

with open('src/pages/public/Login.jsx', 'w') as f:
    f.write(content)
