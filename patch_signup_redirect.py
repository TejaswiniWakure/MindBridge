import re

with open('src/pages/public/Signup.jsx', 'r') as f:
    content = f.read()

old_logic = """      addToast('Account created successfully!', 'success');
      
      // Route based on role
      if (data.user?.role === 'admin') navigate('/admin/dashboard');
      else if (data.user?.role === 'therapist') navigate('/therapist/onboarding');
      else navigate('/app/onboarding');"""

new_logic = """      addToast('Account created successfully!', 'success');
      navigate('/login');"""

content = content.replace(old_logic, new_logic)

with open('src/pages/public/Signup.jsx', 'w') as f:
    f.write(content)
