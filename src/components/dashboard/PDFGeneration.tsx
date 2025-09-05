import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Separator } from '../ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';

interface InvoiceData {
  invoiceNumber: string;
  date: string;
  dueDate: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  items: Array<{
    id: string;
    description: string;
    quantity: number;
    rate: number;
    amount: number;
  }>;
  subtotal: number;
  tax: number;
  total: number;
  notes: string;
  paymentTerms: string;
}

interface GeneratedPDF {
  id: string;
  invoiceNumber: string;
  clientName: string;
  amount: number;
  generatedAt: string;
  downloadUrl: string;
  status: 'generating' | 'ready' | 'failed';
}

export function PDFGeneration() {
  const [selectedTemplate, setSelectedTemplate] = useState('modern');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPDFs, setGeneratedPDFs] = useState<GeneratedPDF[]>([
    {
      id: '1',
      invoiceNumber: 'INV-001',
      clientName: 'Acme Corporation',
      amount: 2500,
      generatedAt: '2025-01-05 14:30',
      downloadUrl: '#',
      status: 'ready'
    },
    {
      id: '2',
      invoiceNumber: 'INV-002',
      clientName: 'TechStart LLC',
      amount: 1200,
      generatedAt: '2025-01-04 16:45',
      downloadUrl: '#',
      status: 'ready'
    },
    {
      id: '3',
      invoiceNumber: 'INV-003',
      clientName: 'Design Studio Pro',
      amount: 1800,
      generatedAt: '2025-01-03 11:20',
      downloadUrl: '#',
      status: 'generating'
    }
  ]);

  const [formData, setFormData] = useState<InvoiceData>({
    invoiceNumber: 'INV-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    clientName: '',
    clientEmail: '',
    clientAddress: '',
    items: [
      { id: '1', description: '', quantity: 1, rate: 0, amount: 0 }
    ],
    subtotal: 0,
    tax: 0,
    total: 0,
    notes: '',
    paymentTerms: 'Payment is due within 15 days of invoice date.'
  });

  const addLineItem = () => {
    const newItem = {
      id: Date.now().toString(),
      description: '',
      quantity: 1,
      rate: 0,
      amount: 0
    };
    setFormData({
      ...formData,
      items: [...formData.items, newItem]
    });
  };

  const removeLineItem = (id: string) => {
    setFormData({
      ...formData,
      items: formData.items.filter(item => item.id !== id)
    });
  };

  const updateLineItem = (id: string, field: string, value: any) => {
    const updatedItems = formData.items.map(item => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'quantity' || field === 'rate') {
          updatedItem.amount = updatedItem.quantity * updatedItem.rate;
        }
        return updatedItem;
      }
      return item;
    });

    const subtotal = updatedItems.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * 0.085; // 8.5% tax rate
    const total = subtotal + tax;

    setFormData({
      ...formData,
      items: updatedItems,
      subtotal,
      tax,
      total
    });
  };

  const generatePDF = async () => {
    setIsGenerating(true);

    // Simulate PDF generation
    setTimeout(() => {
      const newPDF: GeneratedPDF = {
        id: Date.now().toString(),
        invoiceNumber: formData.invoiceNumber,
        clientName: formData.clientName,
        amount: formData.total,
        generatedAt: new Date().toLocaleString(),
        downloadUrl: '#',
        status: 'ready'
      };

      setGeneratedPDFs([newPDF, ...generatedPDFs]);
      setIsGenerating(false);
      
      // Reset form
      setFormData({
        ...formData,
        invoiceNumber: 'INV-' + Math.floor(Math.random() * 1000).toString().padStart(3, '0'),
        clientName: '',
        clientEmail: '',
        clientAddress: '',
        items: [{ id: '1', description: '', quantity: 1, rate: 0, amount: 0 }],
        subtotal: 0,
        tax: 0,
        total: 0,
        notes: ''
      });
    }, 2000);
  };

  const downloadPDF = (pdf: GeneratedPDF) => {
    // Mock PDF download
    console.log('Downloading PDF:', pdf.invoiceNumber);
    // In real app, this would trigger actual PDF download
  };

  const getStatusBadge = (status: GeneratedPDF['status']) => {
    switch (status) {
      case 'ready':
        return <Badge variant="default">Ready</Badge>;
      case 'generating':
        return <Badge variant="secondary">Generating...</Badge>;
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">PDF Generation</h2>
          <p className="text-muted-foreground">Create professional invoice PDFs</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">📥 Bulk Generate</Button>
          <Button>+ New Invoice PDF</Button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Invoice Form */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-6">Invoice Details</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="space-y-2">
                <Label htmlFor="invoiceNumber">Invoice Number</Label>
                <Input
                  id="invoiceNumber"
                  value={formData.invoiceNumber}
                  onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="template">Template</Label>
                <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="modern">Modern Professional</SelectItem>
                    <SelectItem value="classic">Classic Business</SelectItem>
                    <SelectItem value="minimal">Minimal Clean</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="space-y-2">
                <Label htmlFor="date">Invoice Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input
                  id="dueDate"
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                />
              </div>
            </div>

            <Separator className="my-6" />

            <h4 className="font-semibold mb-4">Client Information</h4>
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="clientName">Client Name</Label>
                  <Input
                    id="clientName"
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    placeholder="Enter client name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientEmail">Client Email</Label>
                  <Input
                    id="clientEmail"
                    type="email"
                    value={formData.clientEmail}
                    onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                    placeholder="client@example.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="clientAddress">Client Address</Label>
                <Textarea
                  id="clientAddress"
                  value={formData.clientAddress}
                  onChange={(e) => setFormData({ ...formData, clientAddress: e.target.value })}
                  placeholder="Enter client address"
                  rows={3}
                />
              </div>
            </div>

            <Separator className="my-6" />

            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold">Line Items</h4>
              <Button size="sm" onClick={addLineItem}>+ Add Item</Button>
            </div>
            
            <div className="space-y-4 mb-6">
              {formData.items.map((item, index) => (
                <div key={item.id} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-5 space-y-2">
                    {index === 0 && <Label>Description</Label>}
                    <Input
                      value={item.description}
                      onChange={(e) => updateLineItem(item.id, 'description', e.target.value)}
                      placeholder="Service description"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    {index === 0 && <Label>Qty</Label>}
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateLineItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                      min="0"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    {index === 0 && <Label>Rate</Label>}
                    <Input
                      type="number"
                      value={item.rate}
                      onChange={(e) => updateLineItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <div className="col-span-2 space-y-2">
                    {index === 0 && <Label>Amount</Label>}
                    <Input
                      value={`$${item.amount.toFixed(2)}`}
                      disabled
                    />
                  </div>
                  <div className="col-span-1">
                    {formData.items.length > 1 && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => removeLineItem(item.id)}
                      >
                        ×
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="flex justify-end">
              <div className="w-64 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${formData.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax (8.5%):</span>
                  <span>${formData.tax.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total:</span>
                  <span>${formData.total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <Separator className="my-6" />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="paymentTerms">Payment Terms</Label>
                <Textarea
                  id="paymentTerms"
                  value={formData.paymentTerms}
                  onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Additional notes..."
                  rows={3}
                />
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <Button
                onClick={generatePDF}
                disabled={isGenerating || !formData.clientName || formData.items.every(item => !item.description)}
                size="lg"
              >
                {isGenerating ? 'Generating PDF...' : 'Generate PDF'}
              </Button>
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Recent PDFs</h3>
            <div className="space-y-3">
              {generatedPDFs.slice(0, 5).map((pdf) => (
                <div key={pdf.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="font-medium text-sm">{pdf.invoiceNumber}</span>
                      {getStatusBadge(pdf.status)}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {pdf.clientName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ${pdf.amount.toLocaleString()}
                    </p>
                  </div>
                  {pdf.status === 'ready' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadPDF(pdf)}
                    >
                      📥
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            <Button variant="outline" className="w-full mt-4">
              View All PDFs
            </Button>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                📧 Email PDF to Client
              </Button>
              <Button variant="outline" className="w-full justify-start">
                🔄 Regenerate PDF
              </Button>
              <Button variant="outline" className="w-full justify-start">
                📋 Duplicate Invoice
              </Button>
              <Button variant="outline" className="w-full justify-start">
                💾 Save as Template
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold mb-4">PDF Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Generated Today</span>
                <span className="text-sm font-medium">12</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">This Month</span>
                <span className="text-sm font-medium">247</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Total Revenue</span>
                <span className="text-sm font-medium">$84,230</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}