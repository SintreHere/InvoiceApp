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

interface DashboardProps {
  onUpgrade: () => void;
  onLogout: () => void;
}

export function Dashboard({ onUpgrade, onLogout }: DashboardProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const stats = {
    totalInvoices: 24,
    paidInvoices: 18,
    pendingInvoices: 4,
    overdueInvoices: 2,
    totalRevenue: 12450,
    pendingRevenue: 3200,
    paymentRate: 85
  };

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
                  <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground mt-1">+12% from last month</div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">Pending Revenue</div>
                    <span className="text-2xl">⏳</span>
                  </div>
                  <div className="text-2xl font-bold text-secondary">${stats.pendingRevenue.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground mt-1">{stats.pendingInvoices} pending invoices</div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">Payment Rate</div>
                    <span className="text-2xl">📊</span>
                  </div>
                  <div className="text-2xl font-bold text-primary">{stats.paymentRate}%</div>
                  <Progress value={stats.paymentRate} className="mt-2" />
                </Card>

                <Card className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-sm text-muted-foreground">Overdue</div>
                    <span className="text-2xl">🚨</span>
                  </div>
                  <div className="text-2xl font-bold text-destructive">{stats.overdueInvoices}</div>
                  <div className="text-sm text-muted-foreground mt-1">Need immediate attention</div>
                </Card>
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {[
                      { action: 'Payment received', client: 'Acme Corp', amount: '$2,500', time: '2 hours ago', type: 'success' },
                      { action: 'Reminder sent', client: 'TechStart LLC', amount: '$1,200', time: '5 hours ago', type: 'info' },
                      { action: 'Invoice overdue', client: 'Design Studio', amount: '$800', time: '1 day ago', type: 'warning' }
                    ].map((activity, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4, delay: index * 0.1 }}
                        className="flex items-center justify-between p-3 bg-muted/30 rounded-lg"
                      >
                        <div>
                          <div className="font-medium">{activity.action}</div>
                          <div className="text-sm text-muted-foreground">{activity.client}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{activity.amount}</div>
                          <div className="text-sm text-muted-foreground">{activity.time}</div>
                        </div>
                      </motion.div>
                    ))}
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