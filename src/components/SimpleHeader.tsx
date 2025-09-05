import { Button } from "./ui/button";

interface SimpleHeaderProps {
  onJoinEarlyAccess?: () => void;
  onLogin?: () => void;
}

export function SimpleHeader({ onJoinEarlyAccess, onLogin }: SimpleHeaderProps) {
  return (
    <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container flex h-16 items-center justify-between">
        <span className="font-bold text-lg">InvoiceBot</span>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onLogin}>Sign In</Button>
          <Button onClick={onJoinEarlyAccess}>Join Early Access</Button>
        </div>
      </div>
    </header>
  );
}