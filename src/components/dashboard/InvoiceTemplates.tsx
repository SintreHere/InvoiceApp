import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import api from '../../services/api';
import { useAuth } from '../AuthContext';

interface InvoiceTemplate {
  id: string;
  name: string;
  description: string;
  style: 'modern' | 'classic' | 'minimal' | 'creative';
  primaryColor: string;
  isDefault: boolean;
  fields: {
    companyLogo: boolean;
    companyName: boolean;
    companyAddress: boolean;
    clientInfo: boolean;
    itemsTable: boolean;
    totalSection: boolean;
    paymentTerms: boolean;
    notes: boolean;
  };
}

const DEFAULT_TEMPLATES: InvoiceTemplate[] = [
    {
      id: '1',
      name: 'Modern Professional',
      description: 'Clean and modern invoice design with bold typography and color accents',
      style: 'modern',
      primaryColor: '#030213',
      isDefault: true,
      fields: {
        companyLogo: true,
        companyName: true,
        companyAddress: true,
        clientInfo: true,
        itemsTable: true,
        totalSection: true,
        paymentTerms: true,
        notes: true
      }
    },
    {
      id: '2',
      name: 'Classic Business',
      description: 'Traditional business invoice with formal layout and conservative styling',
      style: 'classic',
      primaryColor: '#1e40af',
      isDefault: false,
      fields: {
        companyLogo: true,
        companyName: true,
        companyAddress: true,
        clientInfo: true,
        itemsTable: true,
        totalSection: true,
        paymentTerms: true,
        notes: false
      }
    },
    {
      id: '3',
      name: 'Minimal Clean',
      description: 'Ultra-clean minimal design focusing on simplicity and readability',
      style: 'minimal',
      primaryColor: '#6b7280',
      isDefault: false,
      fields: {
        companyLogo: false,
        companyName: true,
        companyAddress: true,
        clientInfo: true,
        itemsTable: true,
        totalSection: true,
        paymentTerms: false,
        notes: true
      }
    }
  ];

export function InvoiceTemplates() {
  const { token } = useAuth();
  const [templates, setTemplates] = useState<InvoiceTemplate[]>([...DEFAULT_TEMPLATES]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<InvoiceTemplate | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<string | null>(null);

  useEffect(() => {
    fetchTemplates();
  }, [token]);

  const fetchTemplates = async () => {
    if (!token) return;
    setLoadingTemplates(true);
    try {
      const response = await api.getInvoiceTemplates(token);
      const data = Array.isArray(response.data) ? response.data : [];
      if (data.length > 0) {
        setTemplates(data as InvoiceTemplate[]);
      } else {
        setTemplates([...DEFAULT_TEMPLATES]);
      }
    } catch (error) {
      console.error('Error fetching invoice templates:', error);
      setTemplates([...DEFAULT_TEMPLATES]);
    } finally {
      setLoadingTemplates(false);
    }
  };

  const getStyleBadge = (style: InvoiceTemplate['style']) => {
    const variants = {
      modern: { color: 'default', label: 'Modern' },
      classic: { color: 'secondary', label: 'Classic' },
      minimal: { color: 'outline', label: 'Minimal' },
      creative: { color: 'destructive', label: 'Creative' }
    };
    
    const variant = variants[style];
    return <Badge variant={variant.color as any}>{variant.label}</Badge>;
  };

  const handleSetDefault = (id: string) => {
    setTemplates(templates.map(t => ({
      ...t,
      isDefault: t.id === id
    })));
  };

  const handleDeleteTemplate = (id: string) => {
    if (templates.find(t => t.id === id)?.isDefault) {
      alert('Cannot delete the default template');
      return;
    }
    setTemplates(templates.filter(t => t.id !== id));
  };

  const InvoicePreview = ({ template }: { template: InvoiceTemplate }) => (
    <div className="bg-white text-black p-8 border rounded-lg max-w-2xl mx-auto">
      <div className="mb-8">
        {template.fields.companyLogo && (
          <div className="w-16 h-16 bg-gray-200 rounded mb-4"></div>
        )}
        {template.fields.companyName && (
          <h1 className="text-2xl font-bold mb-2" style={{ color: template.primaryColor }}>
            Your Company Name
          </h1>
        )}
        {template.fields.companyAddress && (
          <div className="text-sm text-gray-600">
            <p>123 Business Street</p>
            <p>City, State 12345</p>
            <p>contact@company.com</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h2 className="font-semibold mb-2" style={{ color: template.primaryColor }}>
            INVOICE
          </h2>
          <p className="text-sm">Invoice #: INV-001</p>
          <p className="text-sm">Date: Jan 10, 2025</p>
          <p className="text-sm">Due Date: Jan 25, 2025</p>
        </div>
        
        {template.fields.clientInfo && (
          <div>
            <h3 className="font-semibold mb-2" style={{ color: template.primaryColor }}>
              Bill To:
            </h3>
            <div className="text-sm">
              <p>Client Company</p>
              <p>456 Client Avenue</p>
              <p>Client City, State 67890</p>
            </div>
          </div>
        )}
      </div>

      {template.fields.itemsTable && (
        <div className="mb-8">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-2" style={{ borderColor: template.primaryColor }}>
                <th className="text-left py-2 text-sm font-semibold">Description</th>
                <th className="text-right py-2 text-sm font-semibold">Qty</th>
                <th className="text-right py-2 text-sm font-semibold">Rate</th>
                <th className="text-right py-2 text-sm font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2 text-sm">Website Development</td>
                <td className="text-right py-2 text-sm">1</td>
                <td className="text-right py-2 text-sm">$2,500</td>
                <td className="text-right py-2 text-sm">$2,500</td>
              </tr>
              <tr className="border-b">
                <td className="py-2 text-sm">UI/UX Design</td>
                <td className="text-right py-2 text-sm">1</td>
                <td className="text-right py-2 text-sm">$1,200</td>
                <td className="text-right py-2 text-sm">$1,200</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {template.fields.totalSection && (
        <div className="flex justify-end mb-8">
          <div className="w-64">
            <div className="flex justify-between py-1">
              <span className="text-sm">Subtotal:</span>
              <span className="text-sm">$3,700</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-sm">Tax (8.5%):</span>
              <span className="text-sm">$314.50</span>
            </div>
            <div className="flex justify-between py-2 border-t font-semibold" style={{ borderColor: template.primaryColor }}>
              <span>Total:</span>
              <span style={{ color: template.primaryColor }}>$4,014.50</span>
            </div>
          </div>
        </div>
      )}

      {template.fields.paymentTerms && (
        <div className="mb-4">
          <h3 className="font-semibold mb-2" style={{ color: template.primaryColor }}>
            Payment Terms
          </h3>
          <p className="text-sm text-gray-600">
            Payment is due within 15 days of invoice date.
          </p>
        </div>
      )}

      {template.fields.notes && (
        <div>
          <h3 className="font-semibold mb-2" style={{ color: template.primaryColor }}>
            Notes
          </h3>
          <p className="text-sm text-gray-600">
            Thank you for your business!
          </p>
        </div>
      )}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Invoice Templates</h2>
          <p className="text-muted-foreground">Customize your invoice design and layout</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>+ New Template</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Custom Invoice Template</DialogTitle>
            </DialogHeader>
            <div className="text-center py-8">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-lg font-semibold mb-2">Custom Template Builder</h3>
              <p className="text-muted-foreground mb-4">
                Advanced template customization coming soon! For now, you can use our pre-designed templates.
              </p>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {templates.map((template, index) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <h3 className="text-lg font-semibold">{template.name}</h3>
                  {getStyleBadge(template.style)}
                </div>
                {template.isDefault && (
                  <Badge variant="default">Default</Badge>
                )}
              </div>
              
              <p className="text-sm text-muted-foreground mb-4">
                {template.description}
              </p>

              <div className="flex items-center space-x-2 mb-4">
                <span className="text-sm text-muted-foreground">Color:</span>
                <div 
                  className="w-6 h-6 rounded-full border-2"
                  style={{ backgroundColor: template.primaryColor }}
                ></div>
                <span className="text-sm font-mono">{template.primaryColor}</span>
              </div>

              <div className="mb-6">
                <p className="text-sm font-medium mb-2">Included Fields:</p>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(template.fields)
                    .filter(([_, enabled]) => enabled)
                    .map(([field]) => (
                      <Badge key={field} variant="outline" className="text-xs">
                        {field.replace(/([A-Z])/g, ' $1').trim()}
                      </Badge>
                    ))}
                </div>
              </div>

              <div className="flex space-x-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline" className="flex-1">
                      Preview
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Invoice Template Preview</DialogTitle>
                    </DialogHeader>
                    <InvoicePreview template={template} />
                  </DialogContent>
                </Dialog>
                
                {!template.isDefault && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleSetDefault(template.id)}
                    className="flex-1"
                  >
                    Set Default
                  </Button>
                )}
                
                {!template.isDefault && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeleteTemplate(template.id)}
                  >
                    Delete
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Template Usage Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">847</div>
            <div className="text-sm text-muted-foreground">Invoices Generated</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-secondary">3</div>
            <div className="text-sm text-muted-foreground">Active Templates</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-accent-foreground">Modern</div>
            <div className="text-sm text-muted-foreground">Most Used Style</div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}