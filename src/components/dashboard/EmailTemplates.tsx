import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import api from '../../services/api';
import { useAuth } from '../AuthContext';

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  type: 'reminder' | 'overdue' | 'thank-you';
  isActive: boolean;
}

const DEFAULT_TEMPLATES: EmailTemplate[] = [
    {
      id: '1',
      name: 'Friendly Reminder',
      subject: 'Payment Reminder: Invoice #{invoice_number}',
      body: `Hi {client_name},

I hope this email finds you well. I wanted to reach out with a friendly reminder about invoice #{invoice_number} for {invoice_amount}, which was due on {due_date}.

I understand that things can get busy, so I thought I'd send a gentle reminder. If you've already processed this payment, please disregard this email.

If you have any questions about the invoice or need any clarification, please don't hesitate to reach out. I'm here to help!

Thank you for your business and I look forward to continuing our work together.

Best regards,
{your_name}`,
      type: 'reminder',
      isActive: true
    },
    {
      id: '2',
      name: 'Overdue Notice',
      subject: 'Important: Overdue Payment for Invoice #{invoice_number}',
      body: `Dear {client_name},

I hope you're doing well. I'm writing to inform you that payment for invoice #{invoice_number} in the amount of {invoice_amount} is now overdue. The original due date was {due_date}.

I understand that oversights happen, and I wanted to bring this to your attention. To maintain our positive business relationship, I would appreciate if we could resolve this matter promptly.

Please let me know when I can expect payment, or if there are any issues I should be aware of.

Thank you for your immediate attention to this matter.

Best regards,
{your_name}`,
      type: 'overdue',
      isActive: true
    },
    {
      id: '3',
      name: 'Payment Received',
      subject: 'Thank you for your payment - Invoice #{invoice_number}',
      body: `Hi {client_name},

Thank you for your recent payment of {invoice_amount} for invoice #{invoice_number}. I've received the payment and your account is now up to date.

I really appreciate your business and prompt payment. It's clients like you that make running my business a pleasure.

I look forward to continuing our professional relationship and working together on future projects.

If you need anything else, please don't hesitate to reach out.

Best regards,
{your_name}`,
      type: 'thank-you',
      isActive: true
    }
  ];

export function EmailTemplates() {
  const { token } = useAuth();
  const [templates, setTemplates] = useState<EmailTemplate[]>([...DEFAULT_TEMPLATES]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, [token]);

  const fetchTemplates = async () => {
    if (!token) return;
    setLoadingTemplates(true);
    try {
      const response = await api.getEmailTemplates(token);
      const data = Array.isArray(response.data) ? response.data : [];
      // If backend returns actual templates, use them; otherwise fall back to defaults
      if (data.length > 0) {
        setTemplates(data as EmailTemplate[]);
      } else {
        setTemplates([...DEFAULT_TEMPLATES]);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      // Fall back to defaults on error
      setTemplates([...DEFAULT_TEMPLATES]);
    } finally {
      setLoadingTemplates(false);
    }
  };

  const getTypeBadge = (type: EmailTemplate['type']) => {
    switch (type) {
      case 'reminder':
        return <Badge variant="secondary">Reminder</Badge>;
      case 'overdue':
        return <Badge variant="destructive">Overdue</Badge>;
      case 'thank-you':
        return <Badge variant="default">Thank You</Badge>;
      default:
        return <Badge variant="secondary">Other</Badge>;
    }
  };

  const handleSaveTemplate = (template: EmailTemplate) => {
    if (editingTemplate) {
      setTemplates(templates.map(t => t.id === template.id ? template : t));
    } else {
      setTemplates([...templates, { ...template, id: Date.now().toString() }]);
    }
    setEditingTemplate(null);
    setIsCreateDialogOpen(false);
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter(t => t.id !== id));
  };

  const toggleTemplateStatus = (id: string) => {
    setTemplates(templates.map(t => 
      t.id === id ? { ...t, isActive: !t.isActive } : t
    ));
  };

  const TemplateEditor = ({ template, onSave, onCancel }: { 
    template?: EmailTemplate, 
    onSave: (template: EmailTemplate) => void,
    onCancel: () => void
  }) => {
    const [formData, setFormData] = useState<EmailTemplate>(template || {
      id: '',
      name: '',
      subject: '',
      body: '',
      type: 'reminder',
      isActive: true
    });

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Template Name</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter template name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <select
              id="type"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as EmailTemplate['type'] })}
              className="w-full px-3 py-2 border rounded-md bg-background"
            >
              <option value="reminder">Reminder</option>
              <option value="overdue">Overdue</option>
              <option value="thank-you">Thank You</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="subject">Email Subject</Label>
          <Input
            id="subject"
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="Enter email subject"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="body">Email Body</Label>
          <Textarea
            id="body"
            value={formData.body}
            onChange={(e) => setFormData({ ...formData, body: e.target.value })}
            placeholder="Enter email body"
            rows={12}
            className="font-mono text-sm"
          />
        </div>

        <div className="bg-muted/30 rounded-lg p-4">
          <h4 className="font-medium mb-2">Available Variables:</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <code className="bg-background px-2 py-1 rounded">{"{client_name}"}</code>
            <code className="bg-background px-2 py-1 rounded">{"{invoice_number}"}</code>
            <code className="bg-background px-2 py-1 rounded">{"{invoice_amount}"}</code>
            <code className="bg-background px-2 py-1 rounded">{"{due_date}"}</code>
            <code className="bg-background px-2 py-1 rounded">{"{your_name}"}</code>
            <code className="bg-background px-2 py-1 rounded">{"{company_name}"}</code>
          </div>
        </div>

        <div className="flex space-x-3">
          <Button onClick={() => onSave(formData)}>
            {template ? 'Save Changes' : 'Create Template'}
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    );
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
          <h2 className="text-3xl font-bold">Email Templates</h2>
          <p className="text-muted-foreground">Customize your follow-up email templates</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>+ New Template</Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Email Template</DialogTitle>
            </DialogHeader>
            <TemplateEditor
              onSave={handleSaveTemplate}
              onCancel={() => setIsCreateDialogOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">All Templates</TabsTrigger>
          <TabsTrigger value="reminder">Reminders</TabsTrigger>
          <TabsTrigger value="overdue">Overdue</TabsTrigger>
          <TabsTrigger value="thank-you">Thank You</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {templates.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <h3 className="text-lg font-semibold">{template.name}</h3>
                      {getTypeBadge(template.type)}
                      <Badge variant={template.isActive ? 'default' : 'secondary'}>
                        {template.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground mb-2 font-medium">{template.subject}</p>
                    <p className="text-sm text-muted-foreground line-clamp-3">
                      {template.body.substring(0, 200)}...
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleTemplateStatus(template.id)}
                    >
                      {template.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline">Edit</Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Edit Template</DialogTitle>
                        </DialogHeader>
                        <TemplateEditor
                          template={template}
                          onSave={handleSaveTemplate}
                          onCancel={() => {}}
                        />
                      </DialogContent>
                    </Dialog>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteTemplate(template.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </TabsContent>

        {['reminder', 'overdue', 'thank-you'].map(type => (
          <TabsContent key={type} value={type} className="space-y-4">
            {templates
              .filter(template => template.type === type)
              .map((template, index) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                          <h3 className="text-lg font-semibold">{template.name}</h3>
                          <Badge variant={template.isActive ? 'default' : 'secondary'}>
                            {template.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mb-2 font-medium">{template.subject}</p>
                        <p className="text-sm text-muted-foreground line-clamp-3">
                          {template.body.substring(0, 200)}...
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleTemplateStatus(template.id)}
                        >
                          {template.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button size="sm" variant="outline">Edit</Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteTemplate(template.id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
          </TabsContent>
        ))}
      </Tabs>
    </motion.div>
  );
}