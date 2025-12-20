'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, serverTimestamp, doc, writeBatch } from 'firebase/firestore';
import { useCart } from '@/components/providers/CartProvider';
import { useToast } from '@/hooks/use-toast';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { CartItem } from '@/lib/types';

function VerifyPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { clearCart } = useCart();
  const { toast } = useToast();

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying payment and creating order...');

  useEffect(() => {
    const reference = searchParams.get('reference');

    if (isUserLoading || !firestore) {
      return; // Wait for user and firestore to be ready
    }

    if (!reference) {
      setStatus('error');
      setMessage('No payment reference found. Your order could not be processed.');
      return;
    }

    const saveOrder = async () => {
      const storedData = localStorage.getItem('checkoutData');
      if (!storedData || !user) {
        setStatus('error');
        setMessage('Your session expired. Could not retrieve order details.');
        return;
      }

      const { deliveryInfo, cartItems, total } = JSON.parse(storedData) as {
        deliveryInfo: any;
        cartItems: CartItem[];
        total: number;
      };

      if (!cartItems || cartItems.length === 0) {
        setStatus('error');
        setMessage('Your cart is empty. Could not create order.');
        return;
      }

      const orderDocRef = doc(collection(firestore, `users/${user.uid}/orders`));
      const batch = writeBatch(firestore);
      
      const orderData = {
        userId: user.uid,
        orderDate: serverTimestamp(),
        totalAmount: total,
        deliveryAddress: `${deliveryInfo.address}, ${deliveryInfo.city}, ${deliveryInfo.state}`,
        status: 'Processing' as const,
        paymentReference: reference,
      };

      batch.set(orderDocRef, orderData);

      const itemsCollectionRef = collection(firestore, `users/${user.uid}/orders/${orderDocRef.id}/orderItems`);

      for (const item of cartItems) {
        const itemData = {
          orderId: orderDocRef.id,
          productId: item.product.id,
          quantity: item.quantity,
          productName: item.product.name,
          unitPrice: item.product.price,
        };
        const itemDocRef = doc(itemsCollectionRef);
        batch.set(itemDocRef, itemData);
      }
      
      try {
        await batch.commit();
        clearCart();
        localStorage.removeItem('checkoutData');
        setStatus('success');
        setMessage('Your order has been placed successfully!');
        toast({
          title: 'Order Placed!',
          description: `Thank you for your purchase.`,
        });
      } catch (error) {
        console.error('Error placing order: ', error);
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: orderDocRef.path,
          operation: 'create',
          requestResourceData: orderData,
        }));
        setStatus('error');
        setMessage('There was an error saving your order. Please contact support.');
        toast({
          variant: 'destructive',
          title: 'Order Failed',
          description: 'There was an error saving your order. Please try again.',
        });
      }
    };
    
    // In a real app, you would verify the reference with the Paystack API here
    // For this example, we'll assume the payment was successful if a reference exists.
    saveOrder();

  }, [searchParams, user, isUserLoading, firestore, clearCart, router, toast]);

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
          <Button onClick={() => router.push('/orders')}>View Your Orders</Button>
        )}
      </div>
    </div>
  );
}


export default function VerifyPaymentPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VerifyPaymentContent />
        </Suspense>
    )
}
