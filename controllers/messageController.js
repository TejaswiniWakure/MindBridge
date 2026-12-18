const Message = require('../models/Message');
const Booking = require('../models/Booking');
const TherapistClient = require('../models/TherapistClient');
const User = require('../models/User');
const Notification = require('../models/Notification');

const makeConversationId = (idA, idB) => [String(idA), String(idB)].sort().join('_');

exports.getConversations = async (req, res) => {
  try {
    const me = req.user.id;
    const isTherapist = req.user.role === 'therapist';

    const partnerMap = new Map();

    // 1. Partners from Bookings
    const bookings = await Booking.find(isTherapist ? { therapist: me } : { user: me })
      .populate(isTherapist ? 'user' : 'therapist', 'name email role therapistProfile');

    for (const b of bookings) {
      const partner = isTherapist ? b.user : b.therapist;
      if (partner && !partnerMap.has(String(partner._id))) {
        partnerMap.set(String(partner._id), partner);
      }
    }

    // 2. Partners from TherapistClient
    const rels = await TherapistClient.find(isTherapist ? { therapist: me } : { client: me })
      .populate(isTherapist ? 'client' : 'therapist', 'name email role therapistProfile');

    for (const r of rels) {
      const partner = isTherapist ? r.client : r.therapist;
      if (partner && !partnerMap.has(String(partner._id))) {
        partnerMap.set(String(partner._id), partner);
      }
    }

    // 3. Partners from existing Messages
    const existingMsgs = await Message.find({
      $or: [{ sender: me }, { receiver: me }]
    })
      .populate('sender', 'name email role')
      .populate('receiver', 'name email role')
      .sort({ createdAt: -1 });

    for (const m of existingMsgs) {
      const partner = String(m.sender?._id) === String(me) ? m.receiver : m.sender;
      if (partner && !partnerMap.has(String(partner._id))) {
        partnerMap.set(String(partner._id), partner);
      }
    }

    // Build conversation summaries
    const conversations = await Promise.all(
      Array.from(partnerMap.values()).map(async (partner) => {
        const conversationId = makeConversationId(me, partner._id);
        const [lastMessage, unreadCount] = await Promise.all([
          Message.findOne({ conversationId }).sort({ createdAt: -1 }),
          Message.countDocuments({ conversationId, receiver: me, read: false })
        ]);
        return {
          conversationId,
          partner: {
            _id: partner._id,
            name: partner.name,
            email: partner.email,
            role: partner.role
          },
          lastMessage: lastMessage ? lastMessage.text : '',
          lastMessageAt: lastMessage ? lastMessage.createdAt : null,
          unreadCount
        };
      })
    );

    conversations.sort((a, b) => {
      if (!a.lastMessageAt && !b.lastMessageAt) return 0;
      if (!a.lastMessageAt) return 1;
      if (!b.lastMessageAt) return -1;
      return new Date(b.lastMessageAt) - new Date(a.lastMessageAt);
    });

    res.json({ success: true, conversations });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to load conversations' });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const me = req.user.id;

    // Verify user belongs to this conversationId
    const parts = conversationId.split('_');
    if (!parts.includes(String(me))) {
      return res.status(403).json({ success: false, message: 'Unauthorized conversation access' });
    }

    await Message.updateMany(
      { conversationId, receiver: me, read: false },
      { $set: { read: true, readAt: new Date() } }
    );

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
    res.json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to load messages' });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const me = req.user.id;
    const { receiverId, text } = req.body;

    if (!receiverId || !text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Receiver and message text are required.' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Recipient not found.' });
    }

    const conversationId = makeConversationId(me, receiverId);
    const message = await Message.create({
      sender: me,
      receiver: receiverId,
      conversationId,
      text: text.trim()
    });

    const io = req.app.get('io');
    if (io) {
      io.to(String(receiverId)).emit('new_message', message);
    }

    await Notification.create({
      user: receiverId,
      type: 'message',
      title: `New message from ${req.user.name || 'Mindwell User'}`,
      message: text.trim().slice(0, 80),
      link: receiver.role === 'therapist' ? '/therapist/messages' : '/app/messages'
    });

    res.status(201).json({ success: true, message });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Failed to send message' });
  }
};

exports.markRead = async (req, res) => {
  try {
    const message = await Message.findOneAndUpdate(
      { _id: req.params.id, receiver: req.user.id },
      { $set: { read: true, readAt: new Date() } },
      { new: true }
    );
    res.json({ success: true, message });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to mark message read' });
  }
};
