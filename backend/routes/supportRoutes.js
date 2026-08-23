const express = require('express');
const router = express.Router();
const { getTickets, createTicket, replyTicket, updateTicketStatus } = require('../controllers/supportController');
const { protect } = require('../middleware/auth');

router.use(protect);

// GET /api/support/tickets – List support tickets
router.get('/tickets', getTickets);

// POST /api/support/tickets – Create ticket
router.post('/tickets', createTicket);

// POST /api/support/tickets/:id/reply – Add message to ticket
router.post('/tickets/:id/reply', replyTicket);

// PUT /api/support/tickets/:id/status – Update status
router.put('/tickets/:id/status', updateTicketStatus);

module.exports = router;
