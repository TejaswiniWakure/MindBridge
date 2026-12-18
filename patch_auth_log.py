import re

with open('controllers/authController.js', 'r') as f:
    content = f.read()

old_reg = """exports.register = async (req, res, next) => {
  try {"""

new_reg = """exports.register = async (req, res, next) => {
  console.log("=== REGISTER REQUEST RECEIVED ===");
  console.log("BODY:", req.body);
  try {"""

content = content.replace(old_reg, new_reg)

with open('controllers/authController.js', 'w') as f:
    f.write(content)
