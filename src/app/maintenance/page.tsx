'use client';

import Image from 'next/image';
import { Hammer, LogOut } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function MaintenancePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-6 text-center">
      <div className="flex flex-col items-center gap-8 max-w-md">
        <div className="relative h-48 w-48 overflow-hidden rounded-full border-4 border-primary">
          <Image 
            src="/images/BWS logo.jpeg" 
            alt="BORNWITHSWAGGG Logo" 
            fill
            className="object-cover"
            priority
          />
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-3 text-primary">
            <Hammer className="h-8 w-8" />
            <h1 className="text-4xl font-black italic tracking-tighter uppercase">
              Under Construction
            </h1>
          </div>
          <p className="text-muted-foreground font-medium">
            BORNWITHSWAGGG is currently undergoing scheduled maintenance. 
            We're refining the drip to bring you the best streetwear experience. 
            Check back with us shortly!
          </p>
        </div>

        {user && (
          <Button 
            variant="ghost" 
            onClick={handleLogout}
            className="mt-4 gap-2 font-bold uppercase italic text-xs text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            Log Out of Session
          </Button>
        )}
      </div>
    </main>
  );
}
