import { Star, Quote } from "lucide-react";
import { Card } from "./ui/card";

export function SocialProofSection() {
  const testimonials = [
    {
      name: "Sarah Chen",
      title: "Freelance Designer",
      avatar: "SC",
      quote: "I used to spend 2-3 hours every week chasing payments. Now it's completely automated and I get paid 40% faster.",
      rating: 5
    },
    {
      name: "Mike Rodriguez",
      title: "Marketing Consultant",
      avatar: "MR",
      quote: "The professional tone of the automated emails actually improved my client relationships. No more awkward conversations!",
      rating: 5
    },
    {
      name: "Emma Thompson",
      title: "Micro Agency Owner",
      avatar: "ET",
      quote: "Game changer for cash flow. My team can focus on client work instead of admin tasks. ROI was immediate.",
      rating: 5
    }
  ];

  const platformLogos = [
    { name: "Upwork", icon: "U" },
    { name: "Fiverr", icon: "F" },
    { name: "LinkedIn", icon: "in" },
    { name: "Freelancer", icon: "FL" }
  ];

  return (
    <section className="py-24 bg-muted/30">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Loved by <span className="text-primary">Freelancers Everywhere</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Join thousands of freelancers who never chase invoices anymore
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="p-6 space-y-4">
              <div className="flex space-x-1">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                ))}
              </div>
              
              <div className="relative">
                <Quote className="w-8 h-8 text-muted-foreground/20 absolute -top-2 -left-2" />
                <p className="text-muted-foreground italic pl-6">
                  "{testimonial.quote}"
                </p>
              </div>
              
              <div className="flex items-center space-x-3 pt-4">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-primary-foreground font-medium text-sm">
                    {testimonial.avatar}
                  </span>
                </div>
                <div>
                  <div className="font-medium">{testimonial.name}</div>
                  <div className="text-sm text-muted-foreground">{testimonial.title}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="text-center space-y-8">
          <div className="text-muted-foreground">
            Trusted by freelancers from top platforms
          </div>
          
          <div className="flex items-center justify-center space-x-8">
            {platformLogos.map((platform, index) => (
              <div key={index} className="flex items-center space-x-2 text-muted-foreground">
                <div className="w-8 h-8 bg-muted rounded flex items-center justify-center">
                  <span className="text-xs font-bold">{platform.icon}</span>
                </div>
                <span className="text-sm">{platform.name}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center space-x-8 text-sm text-muted-foreground">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>99.9% uptime</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-secondary rounded-full"></div>
              <span>Bank-level security</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-accent rounded-full"></div>
              <span>GDPR compliant</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}