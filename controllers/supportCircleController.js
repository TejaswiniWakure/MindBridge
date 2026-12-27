const SupportCircleMember = require('../models/SupportCircleMember');
const SupportCircleActivity = require('../models/SupportCircleActivity');
const Notification = require('../models/Notification');

exports.getCircle = async (req, res) => {
  try {
    const [members, activities] = await Promise.all([
      SupportCircleMember.find({ user: req.user.id }).sort({ createdAt: -1 }),
      SupportCircleActivity.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(30)
    ]);
    res.json({ success: true, members, activities });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load support circle' });
  }
};

exports.addMember = async (req, res) => {
  try {
    const { name, relation, phone, email, permissions } = req.body || {};
    if (!name || !String(name).trim() || !relation || !phone || !String(phone).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Name, relationship, and phone number are required.'
      });
    }

    const member = await SupportCircleMember.create({
      user: req.user.id,
      name: String(name).trim(),
      relation: String(relation).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim() : '',
      status: 'ACTIVE',
      permissions: {
        emergencyAlerts: permissions?.emergencyAlerts !== undefined ? Boolean(permissions.emergencyAlerts) : true,
        planProgress: Boolean(permissions?.planProgress),
        wellnessSummary: Boolean(permissions?.wellnessSummary)
      }
    });

    const activity = await SupportCircleActivity.create({
      user: req.user.id,
      memberId: member._id,
      memberName: member.name,
      type: 'MEMBER_ADDED',
      title: `Added ${member.name} (${member.relation})`,
      note: 'Trusted contact added to your Support Circle.'
    });

    await Notification.create({
      user: req.user.id,
      type: 'circle_invite',
      title: 'Support Circle Updated',
      message: `${member.name} (${member.relation}) was added to your Support Circle.`,
      link: '/app/support/circle'
    });

    res.status(201).json({ success: true, member, activity });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Failed to add member' });
  }
};

exports.updateMember = async (req, res) => {
  try {
    const { memberId } = req.params;
    const member = await SupportCircleMember.findOne({ _id: memberId, user: req.user.id });
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const { name, relation, phone, email, permissions, status } = req.body || {};
    if (name !== undefined) member.name = String(name).trim();
    if (relation !== undefined) member.relation = String(relation).trim();
    if (phone !== undefined) member.phone = String(phone).trim();
    if (email !== undefined) member.email = String(email).trim();
    if (status !== undefined) member.status = status;
    if (permissions && typeof permissions === 'object') {
      member.permissions = {
        emergencyAlerts: Boolean(permissions.emergencyAlerts),
        planProgress: Boolean(permissions.planProgress),
        wellnessSummary: Boolean(permissions.wellnessSummary)
      };
    }

    await member.save();

    const activity = await SupportCircleActivity.create({
      user: req.user.id,
      memberId: member._id,
      memberName: member.name,
      type: 'PERMISSIONS_UPDATED',
      title: `Updated privacy settings for ${member.name}`,
      note: `Alerts: ${member.permissions.emergencyAlerts ? 'On' : 'Off'} · Plan: ${
        member.permissions.planProgress ? 'On' : 'Off'
      } · Summary: ${member.permissions.wellnessSummary ? 'On' : 'Off'}`
    });

    res.json({ success: true, member, activity });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Failed to update member' });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const { memberId } = req.params;
    const removed = await SupportCircleMember.findOneAndDelete({ _id: memberId, user: req.user.id });
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const activity = await SupportCircleActivity.create({
      user: req.user.id,
      memberId: removed._id,
      memberName: removed.name,
      type: 'MEMBER_REMOVED',
      title: `Removed ${removed.name}`,
      note: 'Removed from your Support Circle.'
    });

    res.json({ success: true, activity });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to remove member' });
  }
};

exports.logActivity = async (req, res) => {
  try {
    const { memberId, type = 'CHECK_IN_PING', note = '' } = req.body || {};

    let member = null;
    if (memberId) {
      member = await SupportCircleMember.findOne({ _id: memberId, user: req.user.id });
    }

    const titles = {
      CHECK_IN_PING: member ? `Sent support check-in to ${member.name}` : 'Requested support check-in',
      SHARE_WIN: member ? `Shared wellness progress with ${member.name}` : 'Shared today’s wellness milestone',
      CALL_LOGGED: member ? `Connected with ${member.name}` : 'Logged a supportive conversation',
      EMERGENCY_PING: member
        ? `Emergency pathway triggered for ${member.name}`
        : 'Opened emergency support pathway'
    };

    const activity = await SupportCircleActivity.create({
      user: req.user.id,
      memberId: member?._id || null,
      memberName: member?.name || 'Support Circle',
      type,
      title: titles[type] || 'Support Circle Activity',
      note: String(note || '').trim() || 'Recorded in your Support Circle log.'
    });

    res.status(201).json({ success: true, activity });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to log activity' });
  }
};
