import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { useAuth } from './AuthContext';

interface JoinEarlyAccessPageProps {
  onSuccess: () => void;
  onBackToHome: () => void;
}

export function JoinEarlyAccessPage({ onSuccess, onBackToHome }: JoinEarlyAccessPageProps) {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { joinEarlyAccess } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await joinEarlyAccess(email);
      setIsSubmitted(true);
    } catch (error) {
      console.error('Early access signup error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/10 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-md"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, type: "spring", bounce: 0.5 }}
            className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <span className="text-3xl text-primary-foreground">🎉</span>
          </motion.div>
          
          <h1 className="text-3xl font-bold mb-4">You're on the list!</h1>
          <p className="text-muted-foreground mb-8">
            Thanks for joining our early access program. We'll notify you as soon as InvoiceBot is ready for you to try.
          </p>
          
          <div className="bg-card border rounded-lg p-4 mb-6">
            <h3 className="font-semibold mb-2">What happens next?</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <span className="text-primary">📧</span>
                <span>We'll send you an email confirmation</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-primary">🏗️</span>
                <span>We'll keep building amazing features</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-primary">🚀</span>
                <span>You'll get first access when we launch</span>
              </div>
            </div>
          </div>
          
          <Button onClick={onBackToHome} variant="outline">
            Back to Homepage
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-primary/10 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Floating Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <motion.div
          className="absolute top-1/4 right-20 w-20 h-20 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl"
          animate={{
            rotateZ: [0, 15, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-1/3 left-16 w-14 h-14 bg-gradient-to-br from-secondary/30 to-accent/30 rounded-2xl"
          animate={{
            scale: [1, 1.3, 1],
            rotateX: [0, 20, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg relative z-10"
      >
        <Card className="p-8 backdrop-blur-sm bg-card/90 border-2 shadow-2xl">
          <Button 
            variant="ghost" 
            onClick={onBackToHome}
            className="absolute top-4 left-4 p-2"
          >
            ← Back
          </Button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mb-8 mt-8"
          >
            <div className="inline-flex items-center bg-primary/10 text-primary px-4 py-2 rounded-full text-sm mb-4">
              ⚡ Early Access
            </div>
            <h1 className="text-4xl font-bold mb-4">
              Get <span className="text-primary">First Access</span>
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Join 500+ freelancers and consultants who are waiting to automate their invoice follow-ups. 
              Be the first to know when InvoiceBot launches!
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-8"
          >
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              <div className="bg-muted/30 rounded-lg p-4 text-center">
                <div className="font-semibold text-primary mb-1">$12/month</div>
                <div className="text-sm text-muted-foreground">Early bird price</div>
              </div>
              <div className="bg-muted/30 rounded-lg p-4 text-center">
                <div className="font-semibold text-primary mb-1">14 days</div>
                <div className="text-sm text-muted-foreground">Free trial</div>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center space-x-3">
                <span className="text-primary">✓</span>
                <span>Unlimited automated follow-ups</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-primary">✓</span>
                <span>Professional email templates</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-primary">✓</span>
                <span>Real-time payment tracking</span>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-primary">✓</span>
                <span>CSV bulk import & PDF generation</span>
              </div>
            </div>
          </motion.div>

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="space-y-4"
          >
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1"
              />
              <Button 
                type="submit" 
                disabled={isLoading}
                className="sm:px-8"
              >
                {isLoading ? 'Joining...' : 'Join Waitlist'}
              </Button>
            </div>
            
            <p className="text-xs text-muted-foreground text-center">
              No spam, unsubscribe at any time. We respect your privacy.
            </p>
          </motion.form>
        </Card>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="mt-6 text-center"
        >
          <div className="inline-flex items-center space-x-6 text-sm text-muted-foreground bg-card/50 rounded-full px-6 py-3">
            <span className="flex items-center space-x-2">
              <span>🔒</span>
              <span>Secure & Private</span>
            </span>
            <span className="flex items-center space-x-2">
              <span>⚡</span>
              <span>Launch Soon</span>
            </span>
            <span className="flex items-center space-x-2">
              <span>🎯</span>
              <span>First 100 Only</span>
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}