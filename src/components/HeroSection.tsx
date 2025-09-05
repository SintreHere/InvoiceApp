import { Button } from "./ui/button";

export function HeroSection() {
  return (
    <section className="py-24 md:py-32 bg-gradient-to-b from-background to-muted/30">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
                Get Paid on Time.{" "}
                <span className="text-muted-foreground">Without Chasing Clients.</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg">
                Automated follow-up emails that remind clients about unpaid invoices—so you focus on work, not admin.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Join Early Access
              </Button>
              <Button size="lg" variant="outline">
                See How It Works
              </Button>
            </div>

            <div className="flex items-center space-x-6 text-muted-foreground">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-primary rounded-full"></div>
                <span>No credit card required</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-secondary rounded-full"></div>
                <span>Free 14-day trial</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-muted/50 aspect-video">
              <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent"></div>
              <div className="flex items-center justify-center h-full">
                <div className="text-center text-muted-foreground">
                  <div className="text-lg font-medium">Dashboard Preview</div>
                  <div className="text-sm">Invoice automation made simple</div>
                </div>
              </div>
            </div>
            
            <div className="absolute -top-4 -right-4 bg-card border rounded-lg p-4 shadow-lg">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Invoice sent!</span>
              </div>
            </div>
            
            <div className="absolute -bottom-4 -left-4 bg-card border rounded-lg p-4 shadow-lg">
              <div className="text-sm">
                <div className="font-medium">Payment reminder</div>
                <div className="text-muted-foreground">Sent automatically</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}