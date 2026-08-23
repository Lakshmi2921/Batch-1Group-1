/**
 * supportController.js – Customer & Vendor Support Ticket Backend Controller
 */
const Ticket = require('../models/Ticket');
const AuditLog = require('../models/AuditLog');

// @desc    Get support tickets (paginated)
// @route   GET /api/support/tickets
const getTickets = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, priority, category } = req.query;

    const query = {};
    if (req.userType === 'customer' || req.userType === 'vendor') {
      query.user = req.userId;
    }
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (category) query.category = category;

    const tickets = await Ticket.find(query)
      .sort('-updatedAt')
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const total = await Ticket.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        tickets,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create support ticket
// @route   POST /api/support/tickets
const createTicket = async (req, res, next) => {
  try {
    const { subject, category, priority, message } = req.body;

    if (!subject || !message) {
      return res.status(400).json({ success: false, message: 'Subject and message are required' });
    }

    const ticket = await Ticket.create({
      user: req.userId,
      userTypeModel: req.userType === 'vendor' ? 'Vendor' : 'Customer',
      userType: req.userType,
      subject,
      category,
      priority,
      messages: [{ sender: req.userId, senderRole: req.userType, message }],
    });

    await AuditLog.create({
      user: req.userId,
      userType: req.userType,
      action: 'create',
      resource: 'ticket',
      resourceId: ticket._id,
      description: `Support ticket ${ticket.ticketId} created`,
    });

    res.status(201).json({ success: true, message: 'Support ticket created', data: { ticket } });
  } catch (error) {
    next(error);
  }
};

// @desc    Reply to ticket
// @route   POST /api/support/tickets/:id/reply
const replyTicket = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'Message is required' });

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

    ticket.messages.push({ sender: req.userId, senderRole: req.userType, message });
    ticket.status = req.userType === 'admin' ? 'in_progress' : 'open';
    await ticket.save();

    res.status(200).json({ success: true, message: 'Reply added', data: { ticket } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update ticket status (Admin / User close)
// @route   PUT /api/support/tickets/:id/status
const updateTicketStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const ticket = await Ticket.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

    res.status(200).json({ success: true, message: 'Ticket status updated', data: { ticket } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTickets, createTicket, replyTicket, updateTicketStatus };
