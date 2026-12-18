import re

with open('src/api/endpoints.js', 'r') as f:
    content = f.read()

old_onboard = """export const onboardingAPI = {
  updateProfile: (data) => API.put('/onboarding/profile', data),
  updateGoals: (data) => API.put('/onboarding/goals', data),
  updatePreferences: (data) => API.put('/onboarding/preferences', data),
  saveConsent: (data) => API.post('/onboarding/consent', data),
  getStatus: () => API.get('/onboarding/status'),
  complete: () => API.put('/onboarding/complete'),
};"""

new_onboard = """export const onboardingAPI = {
  getProfile: () => API.get('/onboarding/profile'),
  updateProfile: (data) => API.put('/onboarding/profile', data),
  getDiscovery: () => API.get('/onboarding/discovery'),
  updateDiscovery: (data) => API.put('/onboarding/discovery', data),
  updateGoals: (data) => API.put('/onboarding/goals', data),
  getStatus: () => API.get('/onboarding/status'),
  complete: () => API.put('/onboarding/complete'),
};"""

content = content.replace(old_onboard, new_onboard)

with open('src/api/endpoints.js', 'w') as f:
    f.write(content)
