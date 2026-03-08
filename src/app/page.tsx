'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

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
      <h1 className="animate-fade-in-out text-5xl font-bold tracking-tighter md:text-7xl">
        <em className="font-headline italic uppercase">BORNWITHSWAGGG 🔥</em>
      </h1>
    </main>
  );
}
