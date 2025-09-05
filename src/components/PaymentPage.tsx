import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Separator } from './ui/separator';

interface PaymentPageProps {
  onSuccess: () => void;
  onBackToDashboard: () => void;
}

export function PaymentPage({ onSuccess, onBackToDashboard }: PaymentPageProps) {
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isLoading, setIsLoading] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvc: '',
    name: ''
  });

  const plans = {
    monthly: { price: '$15', period: '/month', savings: null },
    yearly: { price: '$144', period: '/year', savings: 'Save $36/year' },
    earlybird: { price: '$12', period: '/month', savings: 'Limited Time - 20% Off' }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Mock payment processing
    setTimeout(() => {
      setIsLoading(false);
      onSuccess();
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/10 p-4">
      <div className="max-w-4xl mx-auto py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <Button 
            variant="ghost" 
            onClick={onBackToDashboard}
            className="mb-4"
          >
            ← Back to Dashboard
          </Button>
          <h1 className="text-4xl font-bold mb-2">Choose Your Plan</h1>
          <p className="text-muted-foreground text-lg">
            Upgrade to unlock all features and automate your invoice follow-ups
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Plan Selection */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="p-6">
              <h2 className="text-2xl font-bold mb-6">Select Plan</h2>
              
              <RadioGroup value={selectedPlan} onValueChange={setSelectedPlan} className="space-y-4">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedPlan === 'earlybird' ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                >
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <RadioGroupItem value="earlybird" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-semibold">Early Bird Special</span>
                            <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                              Popular
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">Limited time offer for first 20 users</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">$12</div>
                          <div className="text-sm text-muted-foreground">/month</div>
                          <div className="text-xs text-primary font-medium">Save $36/year</div>
                        </div>
                      </div>
                    </div>
                  </label>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedPlan === 'monthly' ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                >
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <RadioGroupItem value="monthly" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">Monthly Plan</div>
                          <p className="text-sm text-muted-foreground">Pay monthly, cancel anytime</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">$15</div>
                          <div className="text-sm text-muted-foreground">/month</div>
                        </div>
                      </div>
                    </div>
                  </label>
                </motion.div>

                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    selectedPlan === 'yearly' ? 'border-primary bg-primary/5' : 'border-border'
                  }`}
                >
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <RadioGroupItem value="yearly" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">Yearly Plan</div>
                          <p className="text-sm text-muted-foreground">Best value - 2 months free</p>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">$144</div>
                          <div className="text-sm text-muted-foreground">/year</div>
                          <div className="text-xs text-primary font-medium">Save $36/year</div>
                        </div>
                      </div>
                    </div>
                  </label>
                </motion.div>
              </RadioGroup>

              <div className="mt-6 p-4 bg-muted/30 rounded-lg">
                <h3 className="font-semibold mb-3">All plans include:</h3>
                <div className="grid sm:grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <span className="text-primary">✓</span>
                    <span>Unlimited invoices & follow-ups</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-primary">✓</span>
                    <span>Professional email templates</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-primary">✓</span>
                    <span>Payment tracking dashboard</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-primary">✓</span>
                    <span>CSV bulk import</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-primary">✓</span>
                    <span>PDF invoice generation</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-primary">✓</span>
                    <span>Priority support</span>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Payment Details */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Card className="p-6 sticky top-8">
              <h2 className="text-2xl font-bold mb-6">Payment Details</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="cardName">Cardholder Name</Label>
                    <Input
                      id="cardName"
                      placeholder="John Doe"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="cardNumber">Card Number</Label>
                    <Input
                      id="cardNumber"
                      placeholder="1234 5678 9012 3456"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="expiry">Expiry Date</Label>
                      <Input
                        id="expiry"
                        placeholder="MM/YY"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="cvc">CVC</Label>
                      <Input
                        id="cvc"
                        placeholder="123"
                        value={cardDetails.cvc}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvc: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Plan</span>
                    <span className="capitalize">{selectedPlan}</span>
                  </div>
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>{plans[selectedPlan as keyof typeof plans].price}{plans[selectedPlan as keyof typeof plans].period}</span>
                  </div>
                  {plans[selectedPlan as keyof typeof plans].savings && (
                    <div className="text-sm text-primary">
                      {plans[selectedPlan as keyof typeof plans].savings}
                    </div>
                  )}
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  size="lg"
                  disabled={isLoading}
                >
                  {isLoading ? 'Processing...' : 'Start 14-Day Free Trial'}
                </Button>

                <div className="text-xs text-center text-muted-foreground space-y-1">
                  <p>🔒 Secured by 256-bit SSL encryption</p>
                  <p>💳 Cancel anytime, no questions asked</p>
                  <p>📧 You'll receive a confirmation email</p>
                </div>
              </form>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}