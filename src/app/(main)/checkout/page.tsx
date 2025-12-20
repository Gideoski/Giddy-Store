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
import { useUser } from '@/firebase';
import { Loader2 } from 'lucide-react';

const hasPaystackKey =
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY &&
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY !== 'your_paystack_public_key_here';

// Main Checkout Page Component
export default function CheckoutPage() {
  const { cartItems, getCartTotal } = useCart();
  const { user } = useUser();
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
  
  const handlePaymentRedirect = async () => {
    if (!validateForm()) {
      return;
    }
    setIsSubmitting(true);
  
    // Store delivery info and cart in localStorage to retrieve on the verification page
    const checkoutData = {
      deliveryInfo: { name, email, address, city, state },
      cartItems,
      total,
    };
    localStorage.setItem('checkoutData', JSON.stringify(checkoutData));

    try {
      const response = await fetch('/api/paystack', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          amount: Math.round(total * 100), // Amount in kobo
        }),
      });

      const { authorization_url, error } = await response.json();

      if (error) {
        throw new Error(error);
      }

      if (authorization_url) {
        router.push(authorization_url); // Redirect to Paystack
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Payment Initialization Failed',
        description: error.message || 'Could not connect to payment gateway.',
      });
      setIsSubmitting(false);
      localStorage.removeItem('checkoutData');
    }
  };

  const handleDummyPayment = () => {
     if (!validateForm()) {
      return;
    }
    setIsSubmitting(true);
    // Store delivery info and cart in localStorage
    const checkoutData = {
      deliveryInfo: { name, email, address, city, state },
      cartItems,
      total,
    };
    localStorage.setItem('checkoutData', JSON.stringify(checkoutData));
    // Redirect to verification with a dummy reference
    router.push('/verify-payment?reference=dummy-payment-reference');
  };

  useEffect(() => {
    if (cartItems.length === 0 && !isSubmitting) {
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
              {cartItems.map(item => {
                const itemPrice = item.product.price || 0;
                const itemTotal = itemPrice * (item.quantity || 0);
                return (
                  <div key={item.product.id} className="flex justify-between text-sm">
                    <span>{item.product.name} x {item.quantity}</span>
                    <span>₦{itemTotal.toFixed(2)}</span>
                  </div>
                );
              })}
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>₦{total.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              {hasPaystackKey ? (
                 <Button onClick={handlePaymentRedirect} className="w-full" disabled={isSubmitting}>
                   {isSubmitting ? (<><Loader2 className="animate-spin" /> Processing...</>) : `Pay with Paystack - ₦${total.toFixed(2)}`}
                 </Button>
              ) : (
                <Button onClick={handleDummyPayment} className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Placing Order...' : `Complete Order - ₦${total.toFixed(2)}`}
                </Button>
              )}
            </CardFooter>
          </Card>
          {!hasPaystackKey && (
            <p className="text-center text-sm text-muted-foreground">
              Payment processing is in demo mode. No real payment will be processed.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
