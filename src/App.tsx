import { Button } from "./components/ui/button";
import { SimpleHeader } from "./components/SimpleHeader";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Toaster } from "./components/ui/sonner";
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './components/AuthContext';
import { LoginPage } from './components/LoginPage';
import { JoinEarlyAccessPage } from './components/JoinEarlyAccessPage';
import { PaymentPage } from './components/PaymentPage';
import { Dashboard } from './components/Dashboard';

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

// Login Route Component  
function LoginRoute() {
  const navigate = useNavigate();
  return (
    <LoginPage 
      onSuccess={() => navigate('/dashboard')} 
      onBackToHome={() => navigate('/')} 
    />
  );
}

// Early Access Route Component
function EarlyAccessRoute() {
  const navigate = useNavigate();
  return (
    <JoinEarlyAccessPage 
      onSuccess={() => navigate('/')} 
      onBackToHome={() => navigate('/')} 
    />
  );
}

// Payment Route Component
function PaymentRoute() {
  const navigate = useNavigate();
  return (
    <PaymentPage 
      onSuccess={() => navigate('/dashboard')} 
      onBackToDashboard={() => navigate('/dashboard')} 
    />
  );
}

// Dashboard Route Component
function DashboardRoute() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Dashboard 
      onUpgrade={() => navigate('/payment')} 
      onLogout={handleLogout} 
    />
  );
}

// Home Page Component
function HomePage() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogin = () => {
    navigate('/login');
  };

  const handleJoinEarlyAccess = () => {
    navigate('/early-access');
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <SimpleHeader onJoinEarlyAccess={handleJoinEarlyAccess} onLogin={handleLogin} />
      
      {/* Floating 3D Elements */}
      <div className="fixed inset-0 pointer-events-none z-10">
        <motion.div
          className="absolute top-20 right-10 w-20 h-20 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl"
          style={{
            transform: `translateY(${scrollY * 0.2}px) rotateX(${scrollY * 0.1}deg) rotateY(${scrollY * 0.05}deg)`,
            transformStyle: 'preserve-3d'
          }}
          animate={{
            rotateZ: [0, 10, 0],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute top-1/3 left-10 w-16 h-16 bg-gradient-to-br from-secondary/20 to-accent/20 rounded-full"
          style={{
            transform: `translateY(${scrollY * -0.15}px) rotateX(${scrollY * -0.08}deg)`,
            transformStyle: 'preserve-3d'
          }}
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-20 w-12 h-12 bg-gradient-to-br from-primary/10 to-destructive/10 rounded-lg"
          style={{
            transform: `translateY(${scrollY * 0.1}px) rotateY(${scrollY * -0.1}deg)`,
            transformStyle: 'preserve-3d'
          }}
          animate={{
            rotateX: [0, 15, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
      </div>
      
      {/* Hero Section */}
      <section className="py-24 bg-gradient-to-b from-background to-muted/30 relative">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center space-y-8 max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                Get Paid on Time.{" "}
                <span className="text-muted-foreground">Without Chasing Clients.</span>
              </h1>
              <p className="text-xl text-muted-foreground">
                Automated follow-up emails that remind clients about unpaid invoices—so you focus on work, not admin.
              </p>
            </motion.div>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button size="lg" onClick={handleJoinEarlyAccess}>Join Early Access</Button>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button size="lg" variant="outline" onClick={handleLogin}>Sign In</Button>
              </motion.div>
            </motion.div>
            
            <motion.div 
              className="flex items-center justify-center space-x-6 text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
            >
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>No credit card required</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-secondary rounded-full"></div>
                <span>Free 14-day trial</span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Pain Points */}
      <section className="py-24 bg-muted/30 relative">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Stop Wasting Hours <span className="text-muted-foreground">Chasing Invoices</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Every freelancer knows the struggle. You've done the work, sent the invoice, and now you're stuck playing the waiting game.
            </p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <motion.div 
              className="bg-card border rounded-2xl p-8 text-center"
              initial={{ opacity: 0, y: 50, rotateX: 15 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              whileHover={{ 
                y: -10, 
                rotateX: 5,
                boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
              }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="w-16 h-16 mx-auto bg-destructive/10 rounded-full flex items-center justify-center mb-4">
                ⏰
              </div>
              <h3 className="text-xl font-semibold mb-2">Hours Lost</h3>
              <p className="text-muted-foreground">Spending valuable time writing follow-up emails instead of doing billable work</p>
            </motion.div>
            <motion.div 
              className="bg-card border rounded-2xl p-8 text-center"
              initial={{ opacity: 0, y: 50, rotateX: 15 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              whileHover={{ 
                y: -10, 
                rotateX: 5,
                boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
              }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="w-16 h-16 mx-auto bg-destructive/10 rounded-full flex items-center justify-center mb-4">
                📧
              </div>
              <h3 className="text-xl font-semibold mb-2">Manual Reminders</h3>
              <p className="text-muted-foreground">Tracking multiple invoices and remembering to send timely payment reminders</p>
            </motion.div>
            <motion.div 
              className="bg-card border rounded-2xl p-8 text-center"
              initial={{ opacity: 0, y: 50, rotateX: 15 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
              whileHover={{ 
                y: -10, 
                rotateX: 5,
                boxShadow: "0 20px 40px rgba(0,0,0,0.1)"
              }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="w-16 h-16 mx-auto bg-destructive/10 rounded-full flex items-center justify-center mb-4">
                😰
              </div>
              <h3 className="text-xl font-semibold mb-2">Awkward Conversations</h3>
              <p className="text-muted-foreground">Feeling uncomfortable asking clients for money that's rightfully yours</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials with Scrolling Brands */}
      <section className="py-24 bg-background overflow-hidden">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Trusted by <span className="text-primary">1000+ Freelancers</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Join thousands of freelancers who've automated their invoice follow-ups and improved their cash flow.
            </p>
          </motion.div>

          {/* Scrolling Brands */}
          <div className="relative mb-16">
            <div className="flex space-x-12 animate-scroll">
              {[
                "Stripe", "PayPal", "Slack", "Notion", "Linear", "Figma", 
                "Framer", "Calendly", "Webflow", "Shopify", "GitHub", "Vercel"
              ].concat([
                "Stripe", "PayPal", "Slack", "Notion", "Linear", "Figma", 
                "Framer", "Calendly", "Webflow", "Shopify", "GitHub", "Vercel"
              ]).map((brand, index) => (
                <div
                  key={index}
                  className="flex-shrink-0 text-2xl font-bold text-muted-foreground/40 hover:text-muted-foreground transition-colors duration-300"
                >
                  {brand}
                </div>
              ))}
            </div>
          </div>

          {/* Testimonials Grid */}
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <motion.div 
              className="bg-card border rounded-2xl p-6"
              initial={{ opacity: 0, y: 30, rotateY: -10 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
              whileHover={{ 
                y: -5, 
                rotateY: 5,
                boxShadow: "0 15px 30px rgba(0,0,0,0.1)"
              }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="mb-4">
                <div className="flex items-center space-x-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-primary">⭐</span>
                  ))}
                </div>
                <p className="text-muted-foreground">
                  "InvoiceBot has saved me at least 5 hours per week. My clients actually pay faster now!"
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  👩‍💻
                </div>
                <div>
                  <div className="font-semibold">Sarah Chen</div>
                  <div className="text-sm text-muted-foreground">Freelance Designer</div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="bg-card border rounded-2xl p-6"
              initial={{ opacity: 0, y: 30, rotateY: -10 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              whileHover={{ 
                y: -5, 
                rotateY: 5,
                boxShadow: "0 15px 30px rgba(0,0,0,0.1)"
              }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="mb-4">
                <div className="flex items-center space-x-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-primary">⭐</span>
                  ))}
                </div>
                <p className="text-muted-foreground">
                  "No more awkward conversations about overdue payments. This tool handles everything professionally."
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-secondary/10 rounded-full flex items-center justify-center">
                  👨‍💼
                </div>
                <div>
                  <div className="font-semibold">Mike Rodriguez</div>
                  <div className="text-sm text-muted-foreground">Marketing Consultant</div>
                </div>
              </div>
            </motion.div>

            <motion.div 
              className="bg-card border rounded-2xl p-6"
              initial={{ opacity: 0, y: 30, rotateY: -10 }}
              whileInView={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
              whileHover={{ 
                y: -5, 
                rotateY: 5,
                boxShadow: "0 15px 30px rgba(0,0,0,0.1)"
              }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="mb-4">
                <div className="flex items-center space-x-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-primary">⭐</span>
                  ))}
                </div>
                <p className="text-muted-foreground">
                  "My cash flow improved dramatically. Clients pay 40% faster since I started using InvoiceBot."
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-accent/10 rounded-full flex items-center justify-center">
                  👩‍⚖️
                </div>
                <div>
                  <div className="font-semibold">Emma Thompson</div>
                  <div className="text-sm text-muted-foreground">Legal Consultant</div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Solution */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Your Personal <span className="text-primary">Invoice Assistant</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Set it up once, and let automation handle the rest. Professional, timely reminders that get you paid faster.
            </p>
          </motion.div>
          
          <motion.div 
            className="bg-card border rounded-xl p-8 max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 50, rotateX: 10 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <motion.div 
                  className="flex items-start space-x-4"
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    📅
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Schedule once, remind automatically</h3>
                    <p className="text-muted-foreground">Set up payment reminders that send themselves at the perfect time</p>
                  </div>
                </motion.div>
                <motion.div 
                  className="flex items-start space-x-4"
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  viewport={{ once: true }}
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    ✅
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Track payment status</h3>
                    <p className="text-muted-foreground">See which invoices are pending, overdue, or paid at a glance</p>
                  </div>
                </motion.div>
                <motion.div 
                  className="flex items-start space-x-4"
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  viewport={{ once: true }}
                >
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    📊
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Professional email templates</h3>
                    <p className="text-muted-foreground">Polite, effective reminders that maintain client relationships</p>
                  </div>
                </motion.div>
              </div>
              
              <motion.div 
                className="bg-muted/50 rounded-lg p-6 space-y-4"
                initial={{ opacity: 0, x: 30, rotateY: -10 }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                viewport={{ once: true }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="flex justify-between items-center">
                  <h4 className="font-semibold">Invoice Dashboard</h4>
                  <div className="flex space-x-2">
                    <motion.div 
                      className="w-3 h-3 bg-primary rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0 }}
                    ></motion.div>
                    <motion.div 
                      className="w-3 h-3 bg-secondary rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                    ></motion.div>
                    <motion.div 
                      className="w-3 h-3 bg-destructive rounded-full"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                    ></motion.div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-3">
                  <motion.div 
                    className="bg-background rounded p-3 text-center"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    viewport={{ once: true }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="text-lg font-bold text-primary">$4,200</div>
                    <div className="text-xs text-muted-foreground">Paid</div>
                  </motion.div>
                  <motion.div 
                    className="bg-background rounded p-3 text-center"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    viewport={{ once: true }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="text-lg font-bold text-secondary">$1,800</div>
                    <div className="text-xs text-muted-foreground">Pending</div>
                  </motion.div>
                  <motion.div 
                    className="bg-background rounded p-3 text-center"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 }}
                    viewport={{ once: true }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="text-lg font-bold text-destructive">$600</div>
                    <div className="text-xs text-muted-foreground">Overdue</div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Simple, <span className="text-primary">Transparent Pricing</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              One plan, everything included. Cancel anytime.
            </p>
          </motion.div>
          
          <div className="max-w-lg mx-auto">
            <motion.div 
              className="bg-card border-2 border-primary/20 rounded-xl p-8 relative"
              initial={{ opacity: 0, y: 50, rotateX: 15, scale: 0.9 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              whileHover={{ 
                y: -10, 
                rotateX: 5,
                boxShadow: "0 25px 50px rgba(0,0,0,0.15)"
              }}
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div className="absolute -top-3 -right-3 bg-primary text-primary-foreground rounded-full px-3 py-1 text-sm font-medium">
                20% OFF
              </div>
              
              <div className="text-center space-y-6">
                <div>
                  <div className="inline-flex items-center bg-primary/10 text-primary px-3 py-1 rounded-full text-sm mb-2">
                    ⚡ Early Bird Special
                  </div>
                  <h3 className="text-2xl font-bold">InvoiceBot Pro</h3>
                  <p className="text-muted-foreground">Everything you need to get paid faster</p>
                </div>
                
                <div>
                  <div className="flex items-center justify-center space-x-2">
                    <span className="text-4xl font-bold">$12</span>
                    <div className="text-left">
                      <div className="text-muted-foreground line-through">$15</div>
                      <div className="text-sm text-muted-foreground">per month</div>
                    </div>
                  </div>
                  <p className="text-sm text-primary font-medium mt-2">
                    Locked rate for first 20 users - Save $36/year!
                  </p>
                </div>
                
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button size="lg" className="w-full" onClick={handleLogin}>Start Free Trial</Button>
                </motion.div>
                
                <div className="text-left space-y-3">
                  <div className="text-sm font-medium">Everything included:</div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2">
                      <span className="text-primary">✓</span>
                      <span>Unlimited invoices & reminders</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-primary">✓</span>
                      <span>Automated follow-up sequences</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-primary">✓</span>
                      <span>Professional email templates</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-primary">✓</span>
                      <span>Payment tracking dashboard</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <motion.div 
            className="text-center space-y-8 max-w-3xl mx-auto"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-5xl font-bold mb-4">
                Never Chase <span className="text-primary">Invoices Again</span>
              </h2>
              <p className="text-xl text-muted-foreground">
                Join the waitlist and be among the first to automate your invoice follow-ups.
              </p>
            </motion.div>
            
            <motion.div 
              className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
            >
              <motion.input
                type="email"
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 border rounded-lg bg-input-background"
                whileFocus={{ scale: 1.02 }}
              />
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button className="px-8" onClick={handleJoinEarlyAccess}>Join Waitlist</Button>
              </motion.div>
            </motion.div>
            
            <motion.div 
              className="flex items-center justify-center space-x-6 text-sm text-muted-foreground"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              viewport={{ once: true }}
            >
              <span>🔒 Free 14-day trial</span>
              <span>💳 No credit card required</span>
              <span>🔄 Cancel anytime</span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/30 border-t py-12">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="font-bold text-lg mb-4">InvoiceBot</div>
            <p className="text-muted-foreground mb-4">
              Automated invoice follow-ups for freelancers and consultants.
            </p>
            <div className="text-sm text-muted-foreground">
              © 2025 InvoiceBot. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// App Content with Routes
function AppContent() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginRoute />} />
      <Route path="/early-access" element={<EarlyAccessRoute />} />
      <Route path="/payment" element={
        <ProtectedRoute>
          <PaymentRoute />
        </ProtectedRoute>
      } />
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardRoute />
        </ProtectedRoute>
      } />
      {/* Redirect any unknown routes to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppContent />
          <Toaster position="top-right" />
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}