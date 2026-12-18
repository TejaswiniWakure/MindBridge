import re

with open('src/api/endpoints.js', 'r') as f:
    content = f.read()

old_assess = """export const assessmentAPI = {
  getAll: () => API.get('/assessments'),
  getById: (id) => API.get(`/assessments/${id}`),
  submit: (data) => API.post('/assessments/submit', data),
  getResults: () => API.get('/assessments/results'),
  getSnapshot: () => API.get('/assessments/snapshot'),
};"""

new_assess = """export const assessmentAPI = {
  getRecommended: () => API.get('/assessments/recommended'),
  start: (id) => API.post(`/assessments/${id}/start`),
  getAttempt: (attemptId) => API.get(`/assessments/attempt/${attemptId}`),
  saveResponse: (attemptId, data) => API.post(`/assessments/attempt/${attemptId}/responses`, data),
  submitAttempt: (attemptId) => API.post(`/assessments/attempt/${attemptId}/submit`),
  generateSnapshot: () => API.post('/assessments/snapshot'),
};"""

content = content.replace(old_assess, new_assess)

with open('src/api/endpoints.js', 'w') as f:
    f.write(content)
