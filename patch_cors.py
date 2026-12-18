import re

with open('server.js', 'r') as f:
    content = f.read()

old_cors = """app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));"""

new_cors = """app.use(cors({
  origin: function (origin, callback) {
    callback(null, true); // Allow any origin in development
  },
  credentials: true
}));"""

content = content.replace(old_cors, new_cors)

with open('server.js', 'w') as f:
    f.write(content)
