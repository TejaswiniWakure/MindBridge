import re

with open('middleware/auth.js', 'r') as f:
    content = f.read()

old_auth = """  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }"""

new_auth = """  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  } else if (req.query?.token) {
    token = req.query.token;
  }"""

content = content.replace(old_auth, new_auth)

with open('middleware/auth.js', 'w') as f:
    f.write(content)
