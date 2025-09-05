import { Check, Zap } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";

export function PricingSection() {
  const features = [
    "Unlimited invoices & reminders",
    "Automated follow-up sequences",
    "Professional email templates",
    "Payment tracking dashboard",
    "Client communication history",
    "Custom reminder schedules",
    "Email & SMS support",
    "14-day free trial"
  ];

  return (
    <section id="pricing" className="py-24">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Simple, <span className="text-primary">Transparent Pricing</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            One plan, everything included. Cancel anytime.
          </p>
        </div>

        <div className="max-w-lg mx-auto">
          <Card className="relative p-8 border-2 border-primary/20 bg-card">
            <div className="text-center space-y-6">
              <div className="space-y-2">
                <Badge variant="secondary" className="bg-primary/10 text-primary">
                  <Zap className="w-3 h-3 mr-1" />
                  Early Bird Special
                </Badge>
                <h3 className="text-2xl font-bold">InvoiceBot Pro</h3>
                <p className="text-muted-foreground">
                  Everything you need to get paid faster
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-center space-x-2">
                  <span className="text-4xl font-bold">$12</span>
                  <div className="text-left">
                    <div className="text-muted-foreground line-through">$15</div>
                    <div className="text-sm text-muted-foreground">per month</div>
                  </div>
                </div>
                <p className="text-sm text-primary font-medium">
                  Locked rate for first 20 users - Save $36/year!
                </p>
              </div>

              <Button size="lg" className="w-full bg-primary hover:bg-primary/90">
                Start Free Trial
              </Button>

              <div className="space-y-4 pt-4">
                <div className="text-sm font-medium text-left">Everything included:</div>
                <div className="grid grid-cols-1 gap-3 text-left">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  No setup fees • No contracts • Cancel anytime
                </p>
                <p className="text-xs text-muted-foreground">
                  Average user gets paid 40% faster and saves 3 hours per week
                </p>
              </div>
            </div>

            <div className="absolute -top-3 -right-3 bg-primary text-primary-foreground rounded-full px-3 py-1 text-sm font-medium shadow-lg">
              20% OFF
            </div>
          </Card>
        </div>

        <div className="text-center mt-8 space-y-4">
          <div className="text-sm text-muted-foreground">
            Questions about pricing? <a href="#" className="text-primary hover:underline">Get in touch</a>
          </div>
          
          <div className="flex items-center justify-center space-x-6 text-xs text-muted-foreground">
            <span>🔒 Secure payments</span>
            <span>💳 All major cards accepted</span>
            <span>🔄 30-day money back guarantee</span>
          </div>
        </div>
      </div>
    </section>
  );
}