import re

with open('src/pages/public/Signup.jsx', 'r') as f:
    content = f.read()

old_state = """  const [loading, setLoading] = useState(false);"""
new_state = """  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');"""

content = content.replace(old_state, new_state)

old_catch = """    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create account', 'error');
    } finally {"""

new_catch = """    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create account';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {"""

content = content.replace(old_catch, new_catch)

old_form = """        <form onSubmit={handleSubmit} className="space-y-5">"""
new_form = """        {errorMsg && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-bold text-center">
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-5">"""

content = content.replace(old_form, new_form)

# And clear error when typing
old_change = """  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };"""

new_change = """  const handleChange = (e) => {
    setErrorMsg('');
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };"""

content = content.replace(old_change, new_change)

with open('src/pages/public/Signup.jsx', 'w') as f:
    f.write(content)
