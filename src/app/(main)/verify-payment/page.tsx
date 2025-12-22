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
  const [message, setMessage] = useState('Verifying payment and creating your order...');

  useEffect(() => {
    const reference = searchParams.get('reference');
    const paystack_status = searchParams.get('status');
    const trxref = searchParams.get('trxref'); // Paystack also uses trxref

    const finalRef = reference || trxref;

    if (!finalRef) {
      setStatus('error');
      setMessage('No payment reference found. Your order could not be processed.');
      return;
    }
    
    // For dummy payments, we bypass the server verification.
    if (finalRef === 'dummy-payment-ref' && paystack_status === 'success') {
      const saveDummyOrder = async () => {
         const storedData = localStorage.getItem('checkoutData');
         if(!storedData) {
            setStatus('error');
            setMessage('Your session expired. Could not retrieve order details.');
            return;
         }

        // The order creation logic is now moved to the API route for real payments.
        // We are just simulating success here. In a real app, you might want to 
        // still hit an API to create the order even for dummy payments.
        try {
          // This is where you would call your backend to save the dummy order
          // using the data from localStorage.
          // For now, we'll just simulate success.
           await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate network delay
           localStorage.removeItem('checkoutData');
           setStatus('success');
           setMessage('Your order has been placed successfully!');
           toast({
             title: 'Order Placed!',
             description: 'Thank you for your purchase.',
           });
        } catch(error) {
            setStatus('error');
            setMessage('There was an error saving your order. Please contact support.');
        }
      }
      saveDummyOrder();
      return;
    }

    // For real payments, we call our new API route to verify on the server.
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
    
    verifyOnServer();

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
