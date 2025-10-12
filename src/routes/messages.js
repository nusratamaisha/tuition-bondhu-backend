const express = require('express');
const {
  getOrCreateConversation,
  getMyConversations,
  sendMessage,
  getConversationMessages,
  markMessagesAsRead,
  deleteMessage,
  getUnreadCount
} = require('../controllers/messageController');

const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes are protected
router.use(protect);

// Conversation routes
router.post('/conversation', getOrCreateConversation);
router.get('/conversations', getMyConversations);
router.get('/conversation/:conversationId', getConversationMessages);
router.put('/conversation/:conversationId/read', markMessagesAsRead);

// Message routes
router.post('/', sendMessage);
router.delete('/:id', deleteMessage);
router.get('/unread-count', getUnreadCount);

module.exports = router;