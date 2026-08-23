/**
 * notificationController.js – Backend Real-Time Notifications Controller
 */
const Notification = require('../models/Notification');
const { notifyUser } = require('../services/socketService');

// @desc    Get user notifications (paginated)
// @route   GET /api/notifications
const getNotifications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, isRead } = req.query;

    const query = { recipient: req.userId };
    if (isRead !== undefined) query.isRead = isRead === 'true';

    const notifications = await Notification.find(query)
      .sort('-createdAt')
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({ recipient: req.userId, isRead: false });

    res.status(200).json({
      success: true,
      data: {
        notifications,
        unreadCount,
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

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, recipient: req.userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.status(200).json({ success: true, data: { notification } });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ recipient: req.userId, isRead: false }, { isRead: true, readAt: new Date() });

    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

// @desc    Send custom real-time notification (Admin/System)
// @route   POST /api/notifications/send
const sendNotification = async (req, res, next) => {
  try {
    const { recipientId, title, message, type = 'system_alert', priority = 'normal' } = req.body;

    const notification = await Notification.create({
      recipient: recipientId,
      recipientType: 'customer',
      type,
      title,
      message,
      priority,
    });

    // Real-time socket push
    notifyUser(recipientId, 'notification', { notification });

    res.status(201).json({ success: true, message: 'Notification sent', data: { notification } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead, sendNotification };
