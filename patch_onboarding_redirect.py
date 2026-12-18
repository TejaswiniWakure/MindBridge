import re

with open('src/pages/user/Onboarding.jsx', 'r') as f:
    content = f.read()

# Add a redirect if they are already completed.
old_use_effect = """  useEffect(() => {
    // If they have an existing status, we could skip onboarding
  }, []);"""

new_use_effect = """  const { user } = useAuth();
  useEffect(() => {
    if (user?.onboardingStatus === 'COMPLETED') {
      navigate('/app/dashboard');
    }
  }, [user]);"""

content = content.replace(old_use_effect, new_use_effect)

with open('src/pages/user/Onboarding.jsx', 'w') as f:
    f.write(content)
