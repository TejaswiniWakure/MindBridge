import re

with open('src/pages/user/Assessments.jsx', 'r') as f:
    content = f.read()

content = content.replace(
    "const { addToast } = useToast();",
    "const { addToast } = useToast();\n  const { refreshUser } = useAuth();"
)

content = content.replace(
    "import { useToast } from '../../components/ui/Toast';",
    "import { useToast } from '../../components/ui/Toast';\nimport { useAuth } from '../../context/AuthContext';"
)

content = content.replace(
    "await assessmentAPI.generateSnapshot();\n       navigate('/app/snapshot');",
    "await assessmentAPI.generateSnapshot();\n       await refreshUser();\n       navigate('/app/snapshot');"
)

with open('src/pages/user/Assessments.jsx', 'w') as f:
    f.write(content)
