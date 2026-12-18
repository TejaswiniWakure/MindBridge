import re

with open('src/App.jsx', 'r') as f:
    content = f.read()

old_logic = """  // Intercept locked routes if onboarding is not completed
  if (requireOnboarding && user.role === 'user' && user.onboardingStatus !== 'COMPLETED') {
    return <Navigate to="/app/onboarding" replace />;
  }"""

new_logic = """  // Intercept locked routes if onboarding is not completed
  if (requireOnboarding && user.role === 'user' && user.onboardingStatus !== 'COMPLETED') {
    return <Navigate to="/app/onboarding" replace />;
  }

  // Intercept Therapists who haven't completed onboarding/subscription
  if (user.role === 'therapist' && window.location.pathname === '/therapist/dashboard') {
    const isSubscribed = user.subscription?.status === 'active';
    const isProfileDone = user.therapistProfile?.isCompleted;
    if (!isSubscribed || !isProfileDone) {
      return <Navigate to="/therapist/onboarding" replace />;
    }
  }"""

content = content.replace(old_logic, new_logic)

with open('src/App.jsx', 'w') as f:
    f.write(content)
