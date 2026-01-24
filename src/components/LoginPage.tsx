import React, { useState } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { useAuth } from './AuthContext';

interface LoginPageProps {
  onSuccess: () => void;
  onBackToHome: () => void;
}

export function LoginPage({ onSuccess, onBackToHome }: LoginPageProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    companyName: ''
  });
  const [error, setError] = useState('');
  const { login, signup, loading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate form fields
    if (!formData.email) {
      setError('❌ Please enter your email');
      return;
    }
    if (!formData.password) {
      setError('❌ Please enter your password');
      return;
    }
    if (!isLogin && !formData.name) {
      setError('❌ Please enter your full name');
      return;
    }

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
        toast.success('✅ Login successful — redirecting to dashboard');
      } else {
        await signup(formData.email, formData.password, formData.name, formData.companyName);
        toast.success('✅ Account created — you can now log in');
        setIsLogin(true);
        setFormData({ email: formData.email, password: '', name: '', companyName: '' });
      }
      onSuccess();
    } catch (err: any) {
      const errorMsg = err.message || 'An error occurred. Please try again.';
      console.error('Login error:', err);
      
      if (errorMsg.includes('Invalid credentials')) {
        toast.error('Invalid email or password');
        setError('❌ Invalid email or password. Please check and try again.');
      } else if (errorMsg.includes('Email already registered')) {
        toast.error('Email already registered');
        setError('❌ This email is already registered. Please login instead.');
      } else if (errorMsg.includes('already in use')) {
        toast.error('Email already in use');
        setError('❌ This email is already in use. Please try another email.');
      } else {
        toast.error(errorMsg);
        setError(`❌ ${errorMsg}`);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/20 to-secondary/20 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Floating 3D Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <motion.div
          className="absolute top-20 right-10 w-16 h-16 bg-gradient-to-br from-primary/30 to-secondary/30 rounded-2xl"
          animate={{
            rotateZ: [0, 10, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-20 left-10 w-12 h-12 bg-gradient-to-br from-secondary/20 to-accent/20 rounded-full"
          animate={{
            scale: [1, 1.2, 1],
            rotateX: [0, 15, 0],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="p-8 backdrop-blur-sm bg-card/80 border-2 shadow-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mb-8"
          >
            <Button 
              variant="ghost" 
              onClick={onBackToHome}
              className="absolute top-4 left-4 p-2"
            >
              ← Back
            </Button>
            <h1 className="text-3xl font-bold mb-2">
              {isLogin ? 'Welcome back' : 'Create account'}
            </h1>
            <p className="text-muted-foreground">
              {isLogin 
                ? 'Sign in to your InvoiceBot account' 
                : 'Get started with automated invoicing'
              }
            </p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-red-500/10 border border-red-500/50 rounded-md text-red-600 text-sm"
              >
                {error}
              </motion.div>
            )}

            {!isLogin && (
              <>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 }}
                  className="space-y-2"
                >
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required={!isLogin}
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.35 }}
                  className="space-y-2"
                >
                  <Label htmlFor="company">Company Name</Label>
                  <Input
                    id="company"
                    type="text"
                    placeholder="Enter your company name"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  />
                </motion.div>
              </>
            )}

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="space-y-2"
            >
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="space-y-2"
            >
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.6 }}
            >
              <Button 
                type="submit" 
                className="w-full" 
                size="lg"
                disabled={loading}
              >
                {loading ? 'Loading...' : (isLogin ? 'Sign In' : 'Create Account')}
              </Button>
            </motion.div>
          </form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.7 }}
            className="mt-6 text-center"
          >
            <p className="text-muted-foreground">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <Button
                variant="link"
                onClick={() => setIsLogin(!isLogin)}
                className="ml-1 p-0"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </Button>
            </p>
          </motion.div>

          {isLogin && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.8 }}
              className="mt-4 text-center"
            >
              <Button variant="link" className="text-sm text-muted-foreground">
                Forgot your password?
              </Button>
            </motion.div>
          )}
        </Card>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="mt-6 text-center text-sm text-muted-foreground"
        >
          <div className="flex items-center justify-center space-x-4">
            <span>🔒 Secure login</span>
            <span>✅ 14-day free trial</span>
            <span>🚀 Get started instantly</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}