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

// A placeholder function for when Paystack is not configured.
const useDummyPayment = ({onSuccess}: {onSuccess: (reference?: any) => void}) => {
  return () => onSuccess({ reference: 'dummy-payment-reference' });
};


export default function CheckoutPage() {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const router = useRouter();
  const { toast } = useToast();
  const total = getCartTotal();

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  
  const hasPaystackKey = !!(process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY && process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY !== "your_paystack_public_key_here");

  const onPaymentSuccess = (reference?: any) => {
    toast({
      title: 'Order Placed!',
      description: `Thank you for your purchase. Your order is being processed. ${reference ? `Payment reference: ${reference.reference}`: ''}`,
    });
    clearCart();
    router.push('/home');
  };

  const onPaymentClose = () => {
    toast({
      variant: 'destructive',
      title: 'Payment Closed',
      description: 'The payment modal was closed.',
    });
  };

  const paystackConfig = {
    reference: (new Date()).getTime().toString(),
    email,
    amount: total * 100, // Amount in kobo
    publicKey: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || '',
  };

  // Conditionally use the real Paystack hook or a dummy one.
  const initializePayment = hasPaystackKey 
    ? usePaystackPayment(paystackConfig) 
    : useDummyPayment({onSuccess: onPaymentSuccess});

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !name || !address || !city || !state) {
        toast({
            variant: 'destructive',
            title: 'Missing Information',
            description: 'Please fill out all delivery information fields.',
        });
        return;
    }
    
    if (hasPaystackKey) {
        initializePayment({onSuccess: onPaymentSuccess, onClose: onPaymentClose});
    } else {
        // If no key, the dummy hook will just call onSuccess directly.
        (initializePayment as () => void)();
    }
  };

  useEffect(() => {
    if (cartItems.length === 0) {
      router.push('/home');
    }
  }, [cartItems, router]);

  if (cartItems.length === 0) {
    return null; // Render nothing while redirecting
  }

  return (
    <div className="container mx-auto max-w-4xl">
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Checkout</h1>
      <form onSubmit={handlePayment} className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Delivery Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" placeholder="123 Giddy Lane" required value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" placeholder="Lagos" required value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" placeholder="Lagos" required value={state} onChange={(e) => setState(e.target.value)} />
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
                  <span>${(item.product.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full">
                {hasPaystackKey ? `Pay with Paystack - $${total.toFixed(2)}` : `Complete Order - $${total.toFixed(2)}`}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </form>
    </div>
  );
}
