import { Twitter, Linkedin, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-muted/30 border-t">
      <div className="container py-12">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold">I</span>
              </div>
              <span className="font-semibold">InvoiceBot</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Automated invoice follow-ups for freelancers and consultants. 
              Get paid faster, work stress-free.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Product</h4>
            <div className="space-y-2 text-sm">
              <a href="#" className="text-muted-foreground hover:text-foreground block">Features</a>
              <a href="#" className="text-muted-foreground hover:text-foreground block">Pricing</a>
              <a href="#" className="text-muted-foreground hover:text-foreground block">Integrations</a>
              <a href="#" className="text-muted-foreground hover:text-foreground block">API</a>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Support</h4>
            <div className="space-y-2 text-sm">
              <a href="#" className="text-muted-foreground hover:text-foreground block">Help Center</a>
              <a href="#" className="text-muted-foreground hover:text-foreground block">Contact Us</a>
              <a href="#" className="text-muted-foreground hover:text-foreground block">Status</a>
              <a href="#" className="text-muted-foreground hover:text-foreground block">Community</a>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Connect</h4>
            <div className="flex space-x-4">
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-foreground">
                <Mail className="w-5 h-5" />
              </a>
            </div>
            <div className="text-sm text-muted-foreground">
              <p>Follow us for updates</p>
              <p>support@invoicebot.com</p>
            </div>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="text-sm text-muted-foreground">
            © 2025 InvoiceBot. All rights reserved.
          </div>
          <div className="flex space-x-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground">Privacy Policy</a>
            <a href="#" className="hover:text-foreground">Terms of Service</a>
            <a href="#" className="hover:text-foreground">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}