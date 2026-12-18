import re

with open('src/pages/public/Login.jsx', 'r') as f:
    content = f.read()

old_login_routing = """      if (user?.role === 'admin') navigate('/admin/dashboard');
      else if (user?.role === 'therapist') navigate(user.subscription?.status === 'active' && user.therapistProfile?.isCompleted ? '/therapist/dashboard' : '/therapist/onboarding');
      else navigate('/app/dashboard');"""

new_login_routing = """      if (user?.role === 'admin') navigate('/admin/dashboard');
      else if (user?.role === 'therapist') {
         if (user.therapistProfile?.isCompleted && user.therapistProfile?.verificationStatus === 'APPROVED') {
            navigate('/therapist/dashboard');
         } else {
            navigate('/therapist/onboarding');
         }
      }
      else {
         if (user.onboardingStatus !== 'COMPLETED') navigate('/app/onboarding');
         else navigate('/app/dashboard');
      }"""

content = content.replace(old_login_routing, new_login_routing)

with open('src/pages/public/Login.jsx', 'w') as f:
    f.write(content)
