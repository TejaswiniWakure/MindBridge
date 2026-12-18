import re

with open('src/App.jsx', 'r') as f:
    content = f.read()

content = content.replace("import { CheckIns } from './pages/user/CheckIns';", "import { Tracking } from './pages/user/Tracking';")
content = content.replace('<Route path="check-ins" element={<CheckIns />} />', '<Route path="tracking" element={<Tracking />} />')

with open('src/App.jsx', 'w') as f:
    f.write(content)
