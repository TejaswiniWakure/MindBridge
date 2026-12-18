import re

with open('src/pages/public/Signup.jsx', 'r') as f:
    content = f.read()

old_catch = """    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create account';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {"""

new_catch = """    } catch (err) {
      console.error('SIGNUP ERROR:', err);
      let debugStr = err.message;
      if (err.response) debugStr += ' | Status: ' + err.response.status;
      else if (err.request) debugStr += ' | Network Error (No Response)';
      
      const msg = err.response?.data?.message || 'Error: ' + debugStr;
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {"""

content = content.replace(old_catch, new_catch)

with open('src/pages/public/Signup.jsx', 'w') as f:
    f.write(content)
