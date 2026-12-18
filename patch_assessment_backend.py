import re

# 1. Update routes/assessmentRoutes.js
with open('routes/assessmentRoutes.js', 'r') as f:
    routes_content = f.read()

routes_content = routes_content.replace(
    "router.post('/snapshot', c.generateSnapshot);",
    "router.post('/snapshot', c.generateSnapshot);\nrouter.get('/results', c.getResults);"
)

with open('routes/assessmentRoutes.js', 'w') as f:
    f.write(routes_content)

# 2. Update controllers/assessmentController.js
with open('controllers/assessmentController.js', 'r') as f:
    controller_content = f.read()

get_results_code = """
exports.getResults = async (req, res) => {
    try {
        const AssessmentResult = require('../models/AssessmentResult');
        const results = await AssessmentResult.find({ user: req.user.id }).sort({ completedAt: -1 });
        
        // Group by assessmentId, keeping only the most recent one for the snapshot
        const latest = {};
        for (const r of results) {
            if (!latest[r.assessmentId]) latest[r.assessmentId] = r;
        }
        
        res.json({ success: true, results: Object.values(latest) });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
"""

with open('controllers/assessmentController.js', 'w') as f:
    f.write(controller_content + get_results_code)

# 3. Update src/api/endpoints.js
with open('src/api/endpoints.js', 'r') as f:
    api_content = f.read()

api_content = api_content.replace(
    "generateSnapshot: () => API.post('/assessments/snapshot'),",
    "generateSnapshot: () => API.post('/assessments/snapshot'),\n  getResults: () => API.get('/assessments/results'),"
)

with open('src/api/endpoints.js', 'w') as f:
    f.write(api_content)

