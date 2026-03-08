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
      <div className="animate-fade-in-out">
        <div className="relative h-40 w-80 md:h-60 md:w-[500px]">
          <Image 
            src="/images/BWS logo.jpeg" 
            alt="BORNWITHSWAGGG" 
            fill
            className="object-contain"
            priority
          />
        </div>
      </div>
    </main>
  );
}
