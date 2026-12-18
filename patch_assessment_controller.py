import re

with open('controllers/assessmentController.js', 'r') as f:
    content = f.read()

old_logic = """       const def = await Assessment.findOne({ assessmentId });
       let qIds = def.questions.filter(q => q.type === 'validated_core').map(q => q.id);"""

new_logic = """       const def = await Assessment.findOne({ assessmentId });
       let qIds = def.questions.filter(q => q.type === 'validated_core').map(q => (q._id || q.id).toString());"""

old_logic2 = """    const questions = def.questions.filter(q => attempt.selectedQuestionIds.includes(q.id));"""
new_logic2 = """    const questions = def.questions.filter(q => attempt.selectedQuestionIds.includes((q._id || q.id).toString())).map(q => ({ ...q, id: (q._id || q.id).toString() }));"""

content = content.replace(old_logic, new_logic)
content = content.replace(old_logic2, new_logic2)

with open('controllers/assessmentController.js', 'w') as f:
    f.write(content)
