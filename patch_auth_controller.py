import re

with open('controllers/authController.js', 'r') as f:
    content = f.read()

# Make sure all user object creations in authController include subscription and therapistProfile
old_user = """      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingStatus: user.onboardingStatus,
        onboardingStep: user.onboardingStep
      }"""

new_user = """      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingStatus: user.onboardingStatus,
        onboardingStep: user.onboardingStep,
        subscription: user.subscription,
        therapistProfile: user.therapistProfile
      }"""

content = content.replace(old_user, new_user)

old_user_login = """      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingStatus: user.onboardingStatus,
        onboardingStep: user.onboardingStep,
        goals: user.goals,
        riskStatus: user.riskStatus
      }"""

new_user_login = """      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingStatus: user.onboardingStatus,
        onboardingStep: user.onboardingStep,
        goals: user.goals,
        riskStatus: user.riskStatus,
        subscription: user.subscription,
        therapistProfile: user.therapistProfile
      }"""

content = content.replace(old_user_login, new_user_login)

with open('controllers/authController.js', 'w') as f:
    f.write(content)
