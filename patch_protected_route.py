import re

with open('src/App.jsx', 'r') as f:
    content = f.read()

old_logic = """  if (role && user.role !== role) {
    if (user.role === 'therapist') return <Navigate to="/therapist/dashboard" />;
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
    return <Navigate to="/app/dashboard" />;
  }"""

new_logic = """  if (role && user.role !== role) {
    if (user.role === 'therapist') return <Navigate to="/therapist/dashboard" />;
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" />;
    return <Navigate to="/app/dashboard" />;
  }
  
  if (requireOnboarding) {
    if (user.role === 'therapist') {
       if (!user.therapistProfile?.isCompleted || user.therapistProfile?.verificationStatus !== 'APPROVED') {
          return <Navigate to="/therapist/onboarding" />;
       }
    }
  }"""

content = content.replace(old_logic, new_logic)

with open('src/App.jsx', 'w') as f:
    f.write(content)
