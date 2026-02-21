const express = require('express');
const router = express.Router();
const {
  createTicket,
  getUserTickets,
  getTicketById,
  getAllTickets,
  updateTicketStatus,
  deleteTicket,
} = require('../controllers/ticketController');
const { authenticateUser, authenticateAdmin } = require('../middleware/auth');

// User routes
router.post('/', authenticateUser, createTicket);
router.get('/my-tickets', authenticateUser, getUserTickets);
router.get('/:id', authenticateUser, getTicketById);

// Admin routes
router.get('/', authenticateAdmin, getAllTickets);
router.put('/:id', authenticateAdmin, updateTicketStatus);
router.delete('/:id', authenticateAdmin, deleteTicket);

module.exports = router;
