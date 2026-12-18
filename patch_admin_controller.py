import re

with open('controllers/adminController.js', 'r') as f:
    content = f.read()

new_exports = """
exports.getPayments = async (req, res) => {
  try {
    const therapists = await User.find({ role: 'therapist', 'subscription.status': 'active' })
      .select('name email subscription createdAt')
      .sort({ createdAt: -1 });
      
    // Create mock transactions based on active subscriptions for the dashboard
    const transactions = therapists.map(t => ({
      _id: t._id + '_tx',
      therapistName: t.name,
      therapistEmail: t.email,
      plan: t.subscription?.plan || 'basic',
      amount: t.subscription?.plan === 'elite' ? 199 : t.subscription?.plan === 'pro' ? 79 : 29,
      date: t.createdAt,
      status: 'Paid'
    }));

    res.json({ success: true, transactions });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching payments' });
  }
};
"""

content = content + "\n" + new_exports

with open('controllers/adminController.js', 'w') as f:
    f.write(content)
