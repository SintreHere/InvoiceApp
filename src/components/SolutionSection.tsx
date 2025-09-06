import { CheckCircle, Calendar, BarChart3 } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";

export function SolutionSection() {
  const features = [
    {
      icon: Calendar,
      title: "Schedule once, remind automatically",
      description: "Set up payment reminders that send themselves at the perfect time"
    },
    {
      icon: CheckCircle,
      title: "Track payment status",
      description: "See which invoices are pending, overdue, or paid at a glance"
    },
    {
      icon: BarChart3,
      title: "Professional email templates",
      description: "Polite, effective reminders that maintain client relationships"
    }
  ];

  return (
    <section id="features" className="py-24">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Your Personal <span className="text-primary">Invoice Assistant</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Set it up once, and let automation handle the rest. Professional, timely reminders that get you paid faster.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            {features.map((feature, index) => (
              <div key={index} className="flex space-x-4">
                <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
            
            <div className="pt-4">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                See It In Action
              </Button>
            </div>
          </div>

          <div className="relative">
            <Card className="p-6 bg-gradient-to-br from-card to-muted/30 border-2">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Invoice Dashboard</h3>
                  <div className="flex space-x-2">
                    <div className="w-3 h-3 bg-primary rounded-full"></div>
                    <div className="w-3 h-3 bg-secondary rounded-full"></div>
                    <div className="w-3 h-3 bg-destructive rounded-full"></div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-background rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-primary">$4,200</div>
                    <div className="text-sm text-muted-foreground">Paid</div>
                  </div>
                  <div className="bg-background rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-secondary">$1,800</div>
                    <div className="text-sm text-muted-foreground">Pending</div>
                  </div>
                  <div className="bg-background rounded-lg p-4 text-center">
                    <div className="text-2xl font-bold text-destructive">$600</div>
                    <div className="text-sm text-muted-foreground">Overdue</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-background rounded-lg">
                    <div>
                      <div className="font-medium">Invoice #1001</div>
                      <div className="text-sm text-muted-foreground">Client Corp</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">$1,200</div>
                      <div className="text-sm text-primary">Paid</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-background rounded-lg">
                    <div>
                      <div className="font-medium">Invoice #1002</div>
                      <div className="text-sm text-muted-foreground">StartupXYZ</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">$800</div>
                      <div className="text-sm text-secondary">Reminder sent</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-background rounded-lg">
                    <div>
                      <div className="font-medium">Invoice #1003</div>
                      <div className="text-sm text-muted-foreground">TechCo</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">$600</div>
                      <div className="text-sm text-destructive">5 days overdue</div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <div className="absolute -top-4 -right-4 bg-primary text-primary-foreground rounded-lg p-3 shadow-lg animate-pulse">
              <div className="text-sm font-medium">Reminder scheduled!</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}