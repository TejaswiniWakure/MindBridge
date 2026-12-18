import re

with open('src/App.jsx', 'r') as f:
    content = f.read()

# Add import for TherapistOnboarding
old_imports = "import { TherapistDashboard } from './pages/therapist/TherapistDashboard';"
new_imports = "import { TherapistDashboard } from './pages/therapist/TherapistDashboard';\nimport { TherapistOnboarding } from './pages/therapist/TherapistOnboarding';"

content = content.replace(old_imports, new_imports)

# Add route
old_route = '<Route path="dashboard" element={<ProtectedRoute role="therapist"><TherapistDashboard /></ProtectedRoute>} />'
new_route = """<Route path="onboarding" element={<ProtectedRoute role="therapist"><TherapistOnboarding /></ProtectedRoute>} />
          <Route path="dashboard" element={<ProtectedRoute role="therapist"><TherapistDashboard /></ProtectedRoute>} />"""

content = content.replace(old_route, new_route)

with open('src/App.jsx', 'w') as f:
    f.write(content)
