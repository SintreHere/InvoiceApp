import { Clock, Mail, Stress } from "lucide-react";

export function PainPointSection() {
  const problems = [
    {
      icon: Clock,
      title: "Hours Lost",
      description: "Spending valuable time writing follow-up emails instead of doing billable work"
    },
    {
      icon: Mail,
      title: "Manual Reminders",
      description: "Tracking multiple invoices and remembering to send timely payment reminders"
    },
    {
      icon: Stress,
      title: "Awkward Conversations",
      description: "Feeling uncomfortable asking clients for money that's rightfully yours"
    }
  ];

  return (
    <section className="py-24 bg-muted/30">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight">
            Stop Wasting Hours <span className="text-muted-foreground">Chasing Invoices</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Every freelancer knows the struggle. You've done the work, sent the invoice, and now you're stuck playing the waiting game.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {problems.map((problem, index) => (
            <div key={index} className="bg-card border rounded-2xl p-8 text-center space-y-4 hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 mx-auto bg-destructive/10 rounded-full flex items-center justify-center">
                <problem.icon className="w-8 h-8 text-destructive" />
              </div>
              <h3 className="text-xl font-semibold">{problem.title}</h3>
              <p className="text-muted-foreground">{problem.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex items-center space-x-2 bg-destructive/10 rounded-full px-6 py-3">
            <span className="text-destructive font-medium">The result?</span>
            <span className="text-muted-foreground">Cash flow problems and late nights</span>
          </div>
        </div>
      </div>
    </section>
  );
}