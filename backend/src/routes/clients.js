const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const Client = require('../models/Client');
const Joi = require('joi');

// ✅ Create Client
router.post('/', authenticate, async (req, res) => {
  try {
    const schema = Joi.object({
      clientName: Joi.string().required().max(200),
      primaryEmail: Joi.string().email().required(),
      primaryPhone: Joi.string().pattern(/^\+?[\d\s\-()]{7,20}$/),
      alternateEmail: Joi.string().email(),
      alternatePhone: Joi.string().pattern(/^\+?[\d\s\-()]{7,20}$/),
      address: Joi.string().max(500),
      city: Joi.string().max(100),
      state: Joi.string().max(100),
      zipCode: Joi.string().max(20),
      country: Joi.string().pattern(/^[A-Z]{2}$/),
      companyName: Joi.string().max(200),
      taxId: Joi.string().max(50),
      notes: Joi.string().max(2000),
      tags: Joi.array().items(Joi.string())
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // FIX #3: Check for duplicate email within user's clients
    const existingClient = await Client.findOne({
      userId: req.user.userId,
      primaryEmail: value.primaryEmail
    });
    if (existingClient) {
      return res.status(400).json({ error: 'Client with this email already exists' });
    }

    const client = new Client({
      ...value,
      userId: req.user.userId
    });

    await client.save();
    res.status(201).json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Get All Clients
router.get('/', authenticate, async (req, res) => {
  try {
    const clients = await Client.find({
      userId: req.user.userId,
      isDeleted: false
    }).sort({ createdAt: -1 });

    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Get Client by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const client = await Client.findOne({
      _id: req.params.id,
      userId: req.user.userId
    }).notDeleted();

    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.status(200).json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Update Client
router.put('/:id', authenticate, async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!client || client.userId.toString() !== req.user.userId) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.status(200).json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Delete Client (Soft delete)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const client = await Client.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.status(200).json({ message: 'Client deleted', client });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
