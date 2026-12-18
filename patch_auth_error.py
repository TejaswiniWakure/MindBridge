import re

with open('controllers/authController.js', 'r') as f:
    content = f.read()

old_catch = """  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};"""

new_catch = """  } catch (err) {
    console.error('REGISTER ERROR:', err);
    res.status(500).json({ success: false, message: err.message || 'Server error' });
  }
};"""

content = content.replace(old_catch, new_catch)

with open('controllers/authController.js', 'w') as f:
    f.write(content)
