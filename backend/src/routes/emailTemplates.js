const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');

// Stub routes
router.post('/', authenticate, (req, res) => res.json({ message: 'Create email template - Coming soon' }));
router.get('/', authenticate, (req, res) => res.json({ message: 'List email templates - Coming soon' }));
router.get('/:id', authenticate, (req, res) => res.json({ message: 'Get email template - Coming soon' }));
router.put('/:id', authenticate, (req, res) => res.json({ message: 'Update email template - Coming soon' }));
router.delete('/:id', authenticate, (req, res) => res.json({ message: 'Delete email template - Coming soon' }));

module.exports = router;
