const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');

// Stub routes
router.get('/', authenticate, (req, res) => res.json({ message: 'Get settings - Coming soon' }));
router.put('/', authenticate, (req, res) => res.json({ message: 'Update settings - Coming soon' }));
router.post('/test-email', authenticate, (req, res) => res.json({ message: 'Test email - Coming soon' }));

module.exports = router;
