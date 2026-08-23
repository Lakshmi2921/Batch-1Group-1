const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead, sendNotification } = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(protect);

// GET /api/notifications – Get my notifications
router.get('/', getNotifications);

// PUT /api/notifications/read-all – Mark all as read
router.put('/read-all', markAllAsRead);

// PUT /api/notifications/:id/read – Mark single notification as read
router.put('/:id/read', markAsRead);

// POST /api/notifications/send – Admin push custom notification
router.post('/send', authorize('admin'), sendNotification);

module.exports = router;
