import re

with open('src/pages/public/Signup.jsx', 'r') as f:
    content = f.read()

old_submit = """  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/auth/register', { 
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      showToast('Account created! Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create account', 'error');
    } finally {
      setLoading(false);
    }
  };"""

new_submit = """  const { register } = useAuth();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await register({ 
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      });
      
      showToast('Account created successfully!', 'success');
      
      // Route based on role
      if (data.user?.role === 'admin') navigate('/admin/dashboard');
      else if (data.user?.role === 'therapist') navigate('/therapist/dashboard');
      else navigate('/app/onboarding');
      
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create account', 'error');
    } finally {
      setLoading(false);
    }
  };"""

content = content.replace(old_submit, new_submit)

# Also remove the `const { login } = useAuth();` line that is not used properly anyway.
content = content.replace("const { login } = useAuth(); // or we can just redirect to login", "")

with open('src/pages/public/Signup.jsx', 'w') as f:
    f.write(content)
