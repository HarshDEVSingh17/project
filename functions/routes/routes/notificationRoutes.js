const express = require('express');
const router = express.Router();
const {
  getNotifications,
  getNotification,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getNotificationPreferences,
  updateNotificationPreferences,
  sendBulkNotifications
} = require('../controllers/notificationController');
const { protect } = require('../middleware/auth');
const { admin } = require('../middleware/admin');

// Private routes
router.get('/', protect, getNotifications);
router.get('/preferences', protect, getNotificationPreferences);
router.put('/preferences', protect, updateNotificationPreferences);
router.patch('/read-all', protect, markAllAsRead);
router.get('/:id', protect, getNotification);
router.patch('/:id/read', protect, markAsRead);
router.delete('/:id', protect, deleteNotification);

// Admin only routes
router.post('/', protect, admin, createNotification);
router.post('/bulk', protect, admin, sendBulkNotifications);

module.exports = router;
