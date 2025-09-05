import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

interface Payment {
  id: string;
  client: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'overdue' | 'paid';
  invoiceNumber: string;
  description: string;
  lastReminderSent?: string;
}

export function UpcomingPayments() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  const payments: Payment[] = [
    {
      id: '1',
      client: 'Acme Corporation',
      amount: 2500,
      dueDate: '2025-01-10',
      status: 'pending',
      invoiceNumber: 'INV-001',
      description: 'Website Development Services',
      lastReminderSent: '2025-01-05'
    },
    {
      id: '2',
      client: 'TechStart LLC',
      amount: 1200,
      dueDate: '2025-01-08',
      status: 'overdue',
      invoiceNumber: 'INV-002',
      description: 'UI/UX Design Consultation',
      lastReminderSent: '2025-01-02'
    },
    {
      id: '3',
      client: 'Design Studio Pro',
      amount: 800,
      dueDate: '2025-01-15',
      status: 'pending',
      invoiceNumber: 'INV-003',
      description: 'Brand Identity Package'
    },
    {
      id: '4',
      client: 'StartupX',
      amount: 3200,
      dueDate: '2024-12-30',
      status: 'overdue',
      invoiceNumber: 'INV-004',
      description: 'Full Stack Development',
      lastReminderSent: '2024-12-28'
    },
    {
      id: '5',
      client: 'Creative Agency',
      amount: 1500,
      dueDate: '2025-01-20',
      status: 'pending',
      invoiceNumber: 'INV-005',
      description: 'Marketing Campaign Development'
    }
  ];

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: Payment['status']) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'overdue':
        return <Badge variant="destructive">Overdue</Badge>;
      case 'paid':
        return <Badge variant="default">Paid</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const sendReminder = (paymentId: string) => {
    // Mock reminder sending
    console.log('Sending reminder for payment:', paymentId);
    // In real app, this would call an API
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold">Upcoming Payments</h2>
        <Button>
          + New Invoice
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Amount</p>
              <p className="text-2xl font-bold text-secondary">
                ${payments.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
              </p>
            </div>
            <span className="text-3xl">⏳</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Overdue Amount</p>
              <p className="text-2xl font-bold text-destructive">
                ${payments.filter(p => p.status === 'overdue').reduce((sum, p) => sum + p.amount, 0).toLocaleString()}
              </p>
            </div>
            <span className="text-3xl">🚨</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Invoices</p>
              <p className="text-2xl font-bold">{payments.length}</p>
            </div>
            <span className="text-3xl">📊</span>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <Input
            placeholder="Search by client or invoice number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="overdue">Overdue</SelectItem>
              <SelectItem value="paid">Paid</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Payments Table */}
      <Card>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Invoice #</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last Reminder</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPayments.map((payment, index) => (
                <motion.tr
                  key={payment.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <TableCell className="font-medium">{payment.client}</TableCell>
                  <TableCell className="font-mono text-sm">{payment.invoiceNumber}</TableCell>
                  <TableCell className="max-w-xs truncate">{payment.description}</TableCell>
                  <TableCell className="font-semibold">${payment.amount.toLocaleString()}</TableCell>
                  <TableCell>{formatDate(payment.dueDate)}</TableCell>
                  <TableCell>{getStatusBadge(payment.status)}</TableCell>
                  <TableCell>
                    {payment.lastReminderSent ? (
                      <span className="text-sm text-muted-foreground">
                        {formatDate(payment.lastReminderSent)}
                      </span>
                    ) : (
                      <span className="text-sm text-muted-foreground">Never</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => sendReminder(payment.id)}
                        disabled={payment.status === 'paid'}
                      >
                        Send Reminder
                      </Button>
                      <Button size="sm" variant="ghost">
                        View
                      </Button>
                    </div>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {filteredPayments.length === 0 && (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-4">📭</div>
          <h3 className="text-lg font-semibold mb-2">No payments found</h3>
          <p className="text-muted-foreground">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your filters to see more results.' 
              : 'Create your first invoice to start tracking payments.'}
          </p>
        </Card>
      )}
    </motion.div>
  );
}