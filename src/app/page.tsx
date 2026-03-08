'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function WelcomePage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push('/home');
    }, 5000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <main className="flex h-screen w-full flex-col items-center justify-center bg-background">
      <div className="animate-fade-in-out flex flex-col items-center gap-6">
        <div className="relative h-48 w-48 overflow-hidden rounded-full border-4 border-primary md:h-64 md:w-64">
          <Image 
            src="/images/BWS logo.jpeg" 
            alt="BORNWITHSWAGGG Logo" 
            fill
            className="object-cover"
            priority
          />
        </div>
        <h1 className="animate-text-glow text-4xl font-black italic tracking-tighter text-foreground md:text-6xl">
          BORNWITHSWAGGG
        </h1>
      </div>
    </main>
  );
}
