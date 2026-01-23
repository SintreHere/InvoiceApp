const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');

// Stub routes
router.get('/', authenticate, (req, res) => res.json({ message: 'Get subscription - Coming soon' }));
router.post('/upgrade', authenticate, (req, res) => res.json({ message: 'Upgrade subscription - Coming soon' }));
router.post('/cancel', authenticate, (req, res) => res.json({ message: 'Cancel subscription - Coming soon' }));

module.exports = router;
