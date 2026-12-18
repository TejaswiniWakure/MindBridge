import re

with open('src/App.jsx', 'r') as f:
    content = f.read()

# Add import for TherapistOnboarding
if 'import { TherapistOnboarding }' not in content:
    content = content.replace("import { TherapistDashboard } from './pages/therapist/Dashboard';", 
                              "import { TherapistDashboard } from './pages/therapist/Dashboard';\nimport { TherapistOnboarding } from './pages/therapist/TherapistOnboarding';")

# Add onboarding route
if '<Route path="onboarding"' not in content:
    content = content.replace('<Route path="dashboard" element={<TherapistDashboard />} />', 
                              '<Route path="onboarding" element={<TherapistOnboarding />} />\n        <Route path="dashboard" element={<TherapistDashboard />} />')

with open('src/App.jsx', 'w') as f:
    f.write(content)
