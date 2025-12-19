'use client';

import { useEffect, useState } from 'react';
import { useCart } from '@/components/providers/CartProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { usePaystackPayment } from 'react-paystack';
import { useUser, useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc, writeBatch } from 'firebase/firestore';

const hasPaystackKey =
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY &&
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY !== 'your_paystack_public_key_here';

// A component for the real payment button, to conditionally use the hook
function PaystackButton({ config, onPaymentSuccess, onPaymentClose, validateForm }: any) {
  const initializePayment = usePaystackPayment(config);

  const handlePayment = () => {
    if (!validateForm()) {
      return;
    }
    initializePayment({ onSuccess: onPaymentSuccess, onClose: onPaymentClose });
  };

  return (
    <Button onClick={handlePayment} className="w-full">
      Pay with Paystack - ₦{config.amount / 100}
    </Button>
  );
}

// Main Checkout Page Component
export default function CheckoutPage() {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const total = getCartTotal();

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  const paystackConfig = {
    reference: (new Date()).getTime().toString(),
    email,
    amount: Math.round(total * 100), // Amount in kobo
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
  };

  const saveOrder = async (paymentReference?: string) => {
    if (!user || !firestore) return;
    setIsSubmitting(true);

    const ordersCollection = collection(firestore, `users/${user.uid}/orders`);
    const orderDocRef = doc(ordersCollection); // Create a reference with a new ID
    const batch = writeBatch(firestore);

    const orderData = {
      userId: user.uid,
      orderDate: serverTimestamp(),
      totalAmount: total,
      deliveryAddress: `${address}, ${city}, ${state}`,
      status: 'Processing',
      paymentReference: paymentReference || 'N/A',
    };

    // 1. Set the main order document
    batch.set(orderDocRef, orderData);

    // 2. Add each cart item to the order's "orderItems" subcollection
    const orderItemsCollectionPath = `users/${user.uid}/orders/${orderDocRef.id}/orderItems`;
    const itemsCollection = collection(firestore, orderItemsCollectionPath);

    for (const item of cartItems) {
      const itemDocRef = doc(itemsCollection); // Create a reference for each item
      const itemData = {
        orderId: orderDocRef.id,
        productId: item.product.id,
        quantity: item.quantity,
        price: item.product.price, // Use price from product at time of order
        name: item.product.name,
      };
      batch.set(itemDocRef, itemData);
    }

    // Commit the batch
    batch.commit()
      .then(() => {
        // 3. Clear the cart and navigate on success
        clearCart();
        toast({
          title: 'Order Placed!',
          description: `Thank you for your purchase. Your order is being processed.`,
        });
        router.push('/orders');
      })
      .catch((error) => {
        console.error('Error placing order: ', error);
        
        // Emit a detailed error for debugging
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: orderDocRef.path,
          operation: 'create',
          requestResourceData: orderData
        }));

        toast({
          variant: 'destructive',
          title: 'Order Failed',
          description: 'There was an error saving your order. Please try again.',
        });
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const onPaymentSuccess = (reference?: any) => {
    saveOrder(reference?.reference);
  };
  
  const onPaymentClose = () => {
    toast({
      variant: 'destructive',
      title: 'Payment Closed',
      description: 'The payment modal was closed.',
    });
  };

  const validateForm = () => {
    if (!email || !name || !address || !city || !state) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill out all delivery information fields.',
      });
      return false;
    }
    return true;
  };
  
  const handleDummyPayment = () => {
    if (!validateForm()) {
      return;
    }
    // Simulate successful payment
    saveOrder('dummy-payment-reference');
  };

  useEffect(() => {
    if (cartItems.length === 0 && !isSubmitting) {
       // Only redirect if not in the middle of submitting.
       // This prevents redirecting away while the order is being saved after cart is cleared.
       const onCheckoutPage = window.location.pathname.includes('/checkout');
       if(!onCheckoutPage) router.push('/home');
    }
  }, [cartItems, router, isSubmitting]);

  if (cartItems.length === 0 && !isSubmitting) {
    return null;
  }

  return (
    <div className="container mx-auto max-w-4xl">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Checkout</h1>
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Delivery Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} disabled={isSubmitting}/>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting}/>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" placeholder="123 Giddy Lane" required value={address} onChange={(e) => setAddress(e.target.value)} disabled={isSubmitting}/>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="Lagos" required value={city} onChange={(e) => setCity(e.target.value)} disabled={isSubmitting}/>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" placeholder="Lagos" required value={state} onChange={(e) => setState(e.target.value)} disabled={isSubmitting}/>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-col gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              {cartItems.map(item => (
                <div key={item.product.id} className="flex justify-between text-sm">
                  <span>{item.product.name} x {item.quantity}</span>
                  <span>₦{(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>₦{total.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              {hasPaystackKey ? (
                <PaystackButton
                  config={paystackConfig}
                  onPaymentSuccess={onPaymentSuccess}
                  onPaymentClose={onPaymentClose}
                  validateForm={validateForm}
                />
              ) : (
                <Button onClick={handleDummyPayment} className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Placing Order...' : `Complete Order - ₦${total.toFixed(2)}`}
                </Button>
              )}
            </CardFooter>
          </Card>
          {!hasPaystackKey && (
            <p className="text-center text-sm text-muted-foreground">
              Payment processing is in demo mode. No payment will be processed.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
