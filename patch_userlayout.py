import re

with open('src/layouts/UserLayout.jsx', 'r') as f:
    content = f.read()

# Replace Check-ins with Plan Tracking
content = content.replace("{ name: 'Check-ins', path: '/app/check-ins', icon: CheckSquare }", "{ name: 'Plan Tracking', path: '/app/tracking', icon: CheckSquare }")

with open('src/layouts/UserLayout.jsx', 'w') as f:
    f.write(content)
