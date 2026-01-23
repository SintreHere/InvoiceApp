const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');

// Stub route for payments
// TODO: Implement payment routes

router.post('/', authenticate, async (req, res) => {
  res.json({ message: 'Record payment - Coming soon' });
});

router.get('/', authenticate, async (req, res) => {
  res.json({ message: 'List payments - Coming soon' });
});

router.get('/:id', authenticate, async (req, res) => {
  res.json({ message: 'Get payment - Coming soon' });
});

router.post('/:id/refund', authenticate, async (req, res) => {
  res.json({ message: 'Refund payment - Coming soon' });
});

module.exports = router;
