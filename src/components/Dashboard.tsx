import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { useAuth } from './AuthContext';
import { UpcomingPayments } from './dashboard/UpcomingPayments';
import { EmailTemplates } from './dashboard/EmailTemplates';
import { InvoiceTemplates } from './dashboard/InvoiceTemplates';
import { CSVImport } from './dashboard/CSVImport';
import { PDFGeneration } from './dashboard/PDFGeneration';
import { useClients, useInvoices, usePayments } from '../services/hooks';
import { toast } from 'sonner';

interface DashboardProps {
  onUpgrade: () => void;
  onLogout: () => void;
}

export function Dashboard({ onUpgrade, onLogout }: DashboardProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const { invoices, loading: loadingInvoices, fetchInvoices } = useInvoices();
  const { payments, loading: loadingPayments, fetchPayments } = usePayments();
  const { clients, loading: loadingClients, fetchClients } = useClients();

  // Compute stats from fetched data
  const totalInvoices = invoices?.length || 0;
  const paidInvoices = invoices?.filter((i: any) => i.status === 'paid').length || 0;
  const pendingInvoices = invoices?.filter((i: any) => i.status === 'pending').length || 0;
  const overdueInvoices = invoices?.filter((i: any) => i.status === 'overdue').length || 0;
  const totalRevenue = payments?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0;
  const pendingRevenue = invoices?.reduce((sum: number, inv: any) => sum + ((inv.status === 'pending' && inv.amount) ? inv.amount : 0), 0) || 0;
  const paymentRate = totalInvoices > 0 ? Math.round((paidInvoices / totalInvoices) * 100) : 0;

  React.useEffect(() => {
    (async () => {
      try {
        await fetchInvoices();
        await fetchPayments();
        await fetchClients();
      } catch (err: any) {
        console.error('Dashboard fetch error', err);
        toast.error(err?.message || 'Failed to load dashboard data');
      }
    })();
  }, [fetchInvoices, fetchPayments, fetchClients]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      {/* Header */}
      <div className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">InvoiceBot</h1>
              <Badge variant={user?.plan === 'pro' ? 'default' : 'secondary'}>
                {user?.plan === 'pro' ? 'Pro' : 'Free Trial'}
              </Badge>
            </div>
            
            <div className="flex items-center space-x-4">
              {user?.plan !== 'pro' && (
                <Button onClick={onUpgrade} size="sm">
                  Upgrade to Pro
                </Button>
              )}
              <div className="text-right">
                <div className="font-medium">{user?.name}</div>
                <div className="text-sm text-muted-foreground">{user?.email}</div>
              </div>
              <Button variant="outline" size="sm" onClick={onLogout}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="email-templates">Email Templates</TabsTrigger>
            <TabsTrigger value="invoice-templates">Invoice Templates</TabsTrigger>
            <TabsTrigger value="csv-import">CSV Import</TabsTrigger>
            <TabsTrigger value="pdf-generation">PDF Generation</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">Total Revenue</div>
                    <span className="text-2xl">💰</span>
                  </div>
                  <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground mt-1">{loadingPayments ? 'Loading...' : `Based on ${payments?.length || 0} payments`}</div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">Pending Revenue</div>
                    <span className="text-2xl">⏳</span>
                  </div>
                  <div className="text-2xl font-bold text-secondary">${pendingRevenue.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground mt-1">{pendingInvoices} pending invoices</div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">Payment Rate</div>
                    <span className="text-2xl">📊</span>
                  </div>
                  <div className="text-2xl font-bold text-primary">{paymentRate}%</div>
                  <Progress value={paymentRate} className="mt-2" />
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">Overdue</div>
                    <span className="text-2xl">🚨</span>
                  </div>
                  <div className="text-2xl font-bold text-destructive">{overdueInvoices}</div>
                  <div className="text-sm text-muted-foreground mt-1">Need immediate attention</div>
                </Card>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {(payments?.slice(0, 6) || []).map((p: any, index: number) => (
                      <motion.div
                        key={p._id || index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.05 }}
                        className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                      >
                        <div>
                          <div className="font-medium">Payment received</div>
                          <div className="text-sm text-muted-foreground">{p.clientName || p.client?.clientName || '—'}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">${(p.amount || 0).toLocaleString()}</div>
                          <div className="text-sm text-muted-foreground">{new Date(p.createdAt || p.timestamp || Date.now()).toLocaleString()}</div>
                        </div>
                      </motion.div>
                    ))}
                    {(!payments || payments.length === 0) && (
                      <div className="text-sm text-muted-foreground">No recent activity</div>
                    )}
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2" onClick={() => setActiveTab('csv-import')}>
                      <span className="text-xl">📁</span>
                      <span className="text-sm">Import CSV</span>
                    </Button>
                    <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2" onClick={() => setActiveTab('pdf-generation')}>
                      <span className="text-xl">📄</span>
                      <span className="text-sm">Generate PDF</span>
                    </Button>
                    <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2" onClick={() => setActiveTab('email-templates')}>
                      <span className="text-xl">📧</span>
                      <span className="text-sm">Email Templates</span>
                    </Button>
                    <Button variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2" onClick={() => setActiveTab('payments')}>
                      <span className="text-xl">💳</span>
                      <span className="text-sm">View Payments</span>
                    </Button>
                  </div>
                </Card>
              </div>
            </motion.div>
          </TabsContent>

          <TabsContent value="payments">
            <UpcomingPayments />
          </TabsContent>

          <TabsContent value="email-templates">
            <EmailTemplates />
          </TabsContent>

          <TabsContent value="invoice-templates">
            <InvoiceTemplates />
          </TabsContent>

          <TabsContent value="csv-import">
            <CSVImport />
          </TabsContent>

          <TabsContent value="pdf-generation">
            <PDFGeneration />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}