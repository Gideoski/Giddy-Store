'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Loader2, CheckCircle, AlertCircle, Copy, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

function VerifyPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const db = useFirestore();

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your transaction and creating your order...');
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    const reference = searchParams.get('reference');
    const trxref = searchParams.get('trxref');
    const existingOrderId = searchParams.get('orderId');

    const verifyOnServer = async (ref: string, dummyData?: any) => {
      try {
        const response = await fetch('/api/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dummyData ? { reference: ref, isDummy: true, checkoutData: dummyData } : { reference: ref }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          // Save to Firestore Client Side (since API handles Paystack verification logic)
          // The API returns the metadata needed if we were doing Paystack verification
          // For dummy flow, we have the checkoutData already
          
          const newOrderId = result.orderId;
          const orderData = result.orderData || (dummyData ? {
             userId: dummyData.userId || 'guest',
             items: dummyData.cartItems,
             deliveryAddress: `${dummyData.deliveryInfo.address}, ${dummyData.deliveryInfo.city}, ${dummyData.deliveryInfo.state}`,
             totalAmount: dummyData.total,
             paymentReference: ref,
             status: 'Processing',
             orderDate: serverTimestamp(),
          } : null);

          if (orderData) {
            await setDoc(doc(db, 'orders', newOrderId), orderData);
          }

          setStatus('success');
          setMessage('Your order has been placed successfully!');
          setOrderId(newOrderId);
          toast({
            title: 'Order Placed!',
            description: `Order ${newOrderId} created successfully.`,
          });
        } else {
          setStatus('error');
          setMessage(result.error || 'Verification failed.');
        }
      } catch (error) {
        setStatus('error');
        setMessage('Failed to connect to verification service.');
      }
    };

    if (existingOrderId) {
      // This path is used when the dummy order was already created by the API call in checkout/page.tsx
      setStatus('success');
      setMessage('Your order has been placed successfully!');
      setOrderId(existingOrderId);
      return;
    }

    const finalRef = reference || trxref;
    if (finalRef) {
      verifyOnServer(finalRef);
    } else {
      setStatus('error');
      setMessage('No payment reference found.');
    }
  }, [searchParams, toast, db]);

  const copyToClipboard = () => {
    if (orderId) {
      navigator.clipboard.writeText(orderId);
      toast({
        title: 'Copied!',
        description: 'Order ID copied to clipboard.',
      });
    }
  };

  return (
    <div className="container mx-auto flex min-h-[calc(100vh-8rem)] items-center justify-center">
      <div className="flex w-full max-w-md flex-col items-center justify-center rounded-2xl border-2 border-foreground/10 bg-card p-12 text-center shadow-2xl">
        {status === 'loading' && (
          <div className="space-y-4">
            <Loader2 className="mx-auto h-16 w-16 animate-spin text-primary" />
            <p className="text-lg font-bold italic uppercase tracking-widest animate-pulse">Processing...</p>
          </div>
        )}
        
        {status === 'success' && (
          <div className="space-y-6 animate-in zoom-in duration-300">
            <CheckCircle className="mx-auto h-20 w-20 text-green-500" />
            <div className="space-y-2">
              <h3 className="text-3xl font-black italic uppercase tracking-tighter">Order Placed!</h3>
              <p className="text-sm text-muted-foreground">{message}</p>
            </div>
            
            {orderId && (
              <div className="rounded-lg bg-muted p-4 border-2 border-dashed border-primary/20">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Your Order ID</p>
                <div className="flex items-center justify-center gap-3">
                  <span className="text-2xl font-black italic tracking-tighter text-foreground">{orderId}</span>
                  <Button variant="ghost" size="icon" onClick={copyToClipboard} className="h-8 w-8">
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 pt-4">
              <Link href="/track-order" className="w-full">
                <Button className="w-full font-bold uppercase italic h-12">
                  Track Drip <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-6">
            <AlertCircle className="mx-auto h-20 w-20 text-destructive" />
            <div className="space-y-2">
              <h3 className="text-2xl font-black italic uppercase tracking-tighter">Payment Failed</h3>
              <p className="text-sm text-muted-foreground">{message}</p>
            </div>
            <Button onClick={() => router.push('/checkout')} className="w-full font-bold uppercase italic">
              Try Again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyPaymentPage() {
    return (
        <Suspense fallback={
          <div className="flex min-h-screen items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        }>
            <VerifyPaymentContent />
        </Suspense>
    )
}