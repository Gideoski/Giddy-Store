'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

// This is the component that will be rendered on the client
function VerifyPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your transaction and creating your order...');

  useEffect(() => {
    const reference = searchParams.get('reference');
    const trxref = searchParams.get('trxref'); // Paystack also uses trxref

    const finalRef = reference || trxref;

    if (!finalRef) {
      setStatus('error');
      setMessage('No payment reference found. Your order could not be processed.');
      return;
    }
    
    // For both real and dummy payments, we call our API route to verify on the server.
    const verifyOnServer = async () => {
      try {
        const response = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reference: finalRef }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          setStatus('success');
          setMessage(result.message);
          toast({
            title: 'Order Placed!',
            description: 'Thank you for your purchase.',
          });
        } else {
          setStatus('error');
          setMessage(result.error || 'An unknown error occurred during verification.');
        }
      } catch (error) {
        setStatus('error');
        setMessage('Failed to connect to verification service. Please contact support.');
      }
    };
    
    // This handles the redirect from the dummy payment button
    if (finalRef === 'dummy-payment-ref' && searchParams.get('status') === 'success') {
        setStatus('success');
        setMessage('Your order has been placed successfully!');
         toast({
             title: 'Order Placed!',
             description: 'Thank you for your purchase.',
           });
    } else if (finalRef !== 'dummy-payment-ref') {
        verifyOnServer();
    }


  }, [searchParams, router, toast]);

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center">
      <div className="flex w-full max-w-md flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        {status === 'loading' && <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />}
        {status === 'success' && <CheckCircle className="mx-auto h-12 w-12 text-green-500" />}
        {status === 'error' && <AlertCircle className="mx-auto h-12 w-12 text-destructive" />}
        
        <h3 className="mt-4 text-xl font-semibold">
          {status === 'loading' && 'Processing...'}
          {status === 'success' && 'Payment Successful!'}
          {status === 'error' && 'Payment Failed'}
        </h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">{message}</p>
        
        {status !== 'loading' && (
          <Button onClick={() => router.push(status === 'success' ? '/orders' : '/checkout')}>
            {status === 'success' ? 'View Your Orders' : 'Try Again'}
          </Button>
        )}
      </div>
    </div>
  );
}

// Main page component that uses Suspense
export default function VerifyPaymentPage() {
    return (
        <Suspense fallback={
          <div className="flex min-h-screen items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin" />
          </div>
        }>
            <VerifyPaymentContent />
        </Suspense>
    )
}
