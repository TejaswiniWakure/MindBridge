import re

with open('src/App.jsx', 'r') as f:
    content = f.read()

content = content.replace(
    '<Route path="dashboard" element={<TherapistDashboard />} />',
    '<Route path="dashboard" element={<ProtectedRoute role="therapist" requireOnboarding><TherapistDashboard /></ProtectedRoute>} />'
)

with open('src/App.jsx', 'w') as f:
    f.write(content)
