'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function RedundantVerifyPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/verify-payment');
  }, [router]);

  return null;
}
