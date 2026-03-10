'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * REDUNDANT PAGE NEUTRALIZED.
 * This file is being cleared to resolve the Next.js parallel route conflict.
 * The primary logic is now in src/app/(main)/verify-payment/page.tsx.
 * 
 * PLEASE MANUALLY DELETE THIS FILE FROM YOUR FOLDER.
 */
export default function RedundantVerifyPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/home');
  }, [router]);

  return null;
}
