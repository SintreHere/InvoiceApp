const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const Invoice = require('../models/Invoice');
const Client = require('../models/Client');
const Joi = require('joi');

// FIX #1: Application-level invoice calculations (never in database)
const calculateInvoiceTotals = (invoice) => {
  if (!invoice.items || invoice.items.length === 0) {
    return {
      subtotal: 0,
      taxAmount: 0,
      discountAmount: 0,
      totalAmount: 0,
      balanceAmount: 0
    };
  }

  // Calculate subtotal
  const subtotal = invoice.items.reduce((sum, item) => 
    sum + (item.quantity * item.unitPrice), 0
  );

  // Calculate tax
  const taxAmount = invoice.items.reduce((sum, item) => 
    sum + (item.quantity * item.unitPrice * ((item.taxRate || 0) / 100)), 0
  );

  // Calculate discount (FIX #2: Only one type)
  let discountAmount = 0;
  if (invoice.discountType === 'amount') {
    discountAmount = invoice.discountAmount || 0;
  } else if (invoice.discountType === 'percentage') {
    discountAmount = subtotal * ((invoice.discountPercentage || 0) / 100);
  }

  const totalAmount = Math.max(0, subtotal + taxAmount - discountAmount);
  const balanceAmount = Math.max(0, totalAmount - (invoice.paidAmount || 0));

  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    taxAmount: parseFloat(taxAmount.toFixed(2)),
    discountAmount: parseFloat(discountAmount.toFixed(2)),
    totalAmount: parseFloat(totalAmount.toFixed(2)),
    balanceAmount: parseFloat(balanceAmount.toFixed(2))
  };
};

// ✅ Create Invoice
router.post('/', authenticate, async (req, res) => {
  try {
    const schema = Joi.object({
      clientId: Joi.string().required(),
      invoiceNumber: Joi.string().required().max(50),
      invoiceDate: Joi.date().required(),
      dueDate: Joi.date().required().min(Joi.ref('invoiceDate')),
      items: Joi.array().max(100).items(
        Joi.object({
          description: Joi.string().required().max(1000),
          quantity: Joi.number().required().min(0.001),
          unitPrice: Joi.number().required().min(0),
          taxRate: Joi.number().min(0).max(100)
        })
      ),
      discountType: Joi.string().valid('amount', 'percentage'),
      discountAmount: Joi.number().min(0),
      discountPercentage: Joi.number().min(0).max(100),
      currency: Joi.string().length(3),
      paymentTerms: Joi.string().valid('due_on_receipt', 'net_15', 'net_30', 'net_45', 'net_60'),
      notes: Joi.string().max(10000)
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    // FIX #2: Validate discount mutual exclusivity
    if (value.discountAmount && value.discountAmount > 0 && 
        value.discountPercentage && value.discountPercentage > 0) {
      return res.status(400).json({
        error: 'Cannot set both discount amount and percentage. Choose one.'
      });
    }

    // FIX #5: Validate items count (max 100 embedded)
    if (value.items && value.items.length > 100) {
      return res.status(400).json({
        error: 'Maximum 100 items per invoice. Use separate InvoiceItems collection for larger sets.'
      });
    }

    // Validate client exists and belongs to user
    const client = await Client.findOne({ 
      _id: value.clientId, 
      userId: req.user.userId 
    });
    if (!client) {
      return res.status(404).json({ error: 'Client not found' });
    }

    // Validate invoice number uniqueness per user
    const existingInvoice = await Invoice.findOne({
      userId: req.user.userId,
      invoiceNumber: value.invoiceNumber
    });
    if (existingInvoice) {
      return res.status(400).json({ error: 'Invoice number already exists for this user' });
    }

    // Create invoice
    const invoice = new Invoice({
      ...value,
      userId: req.user.userId,
      itemsCount: value.items?.length || 0
    });

    await invoice.save();

    // Calculate and return totals (FIX #1)
    const totals = calculateInvoiceTotals(invoice);

    res.status(201).json({
      invoice,
      totals
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Get All Invoices
router.get('/', authenticate, async (req, res) => {
  try {
    const filters = { userId: req.user.userId, isDeleted: false };
    
    if (req.query.status) {
      filters.status = req.query.status;
    }
    if (req.query.clientId) {
      filters.clientId = req.query.clientId;
    }

    const invoices = await Invoice.find(filters)
      .populate('clientId', 'clientName primaryEmail')
      .sort({ createdAt: -1 })
      .limit(100);

    const invoicesWithTotals = invoices.map(inv => ({
      ...inv.toObject(),
      totals: calculateInvoiceTotals(inv)
    }));

    res.status(200).json(invoicesWithTotals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Get Invoice by ID
router.get('/:id', authenticate, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      userId: req.user.userId
    }).notDeleted();

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const totals = calculateInvoiceTotals(invoice);

    res.status(200).json({
      ...invoice.toObject(),
      totals
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Update Invoice
router.put('/:id', authenticate, async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      userId: req.user.userId
    });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    // Prevent editing after sent
    if (invoice.status !== 'draft') {
      return res.status(400).json({
        error: 'Cannot edit invoice after it has been sent. Create a new invoice instead.'
      });
    }

    const schema = Joi.object({
      items: Joi.array().max(100),
      discountAmount: Joi.number().min(0),
      discountPercentage: Joi.number().min(0).max(100),
      discountType: Joi.string().valid('amount', 'percentage'),
      notes: Joi.string().max(10000)
    });

    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    Object.assign(invoice, value);
    if (value.items) {
      invoice.itemsCount = value.items.length;
    }

    await invoice.save();

    const totals = calculateInvoiceTotals(invoice);

    res.status(200).json({
      ...invoice.toObject(),
      totals
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Delete Invoice (Soft delete)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, deletedAt: new Date() },
      { new: true }
    );

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.status(200).json({ message: 'Invoice deleted', invoice });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
