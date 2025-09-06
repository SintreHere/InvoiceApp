import { Button } from "./ui/button";
import { useNavigate } from 'react-router-dom';

interface SimpleHeaderProps {
  onJoinEarlyAccess?: () => void;
  onLogin?: () => void;
}

export function SimpleHeader({ onJoinEarlyAccess, onLogin }: SimpleHeaderProps) {
  const navigate = useNavigate();
  
  const handleJoinEarlyAccess = onJoinEarlyAccess || (() => navigate('/early-access'));
  const handleLogin = onLogin || (() => navigate('/login'));
  
  return (
    <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container flex h-16 items-center justify-between">
        <button 
          onClick={() => navigate('/')}
          className="font-bold text-lg hover:opacity-80 transition-opacity"
        >
          InvoiceBot
        </button>
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={handleLogin}>Sign In</Button>
          <Button onClick={handleJoinEarlyAccess}>Join Early Access</Button>
        </div>
      </div>
    </header>
  );
}