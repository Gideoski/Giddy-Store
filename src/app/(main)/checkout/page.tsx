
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
import { useAuth } from '@/components/providers/AuthProvider';
import { Loader2, ArrowLeft, CreditCard } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

const SHIPPING_FEE = 6000;

// Check if the Paystack public key is configured and not the default placeholder
const hasPaystackKey = 
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY && 
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY !== 'pk_test_your_public_key_here' &&
  process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY !== 'your_paystack_public_key_here';

export default function CheckoutPage() {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const db = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const subtotal = getCartTotal();
  const total = subtotal + SHIPPING_FEE;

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
    if (!email.trim() || !name.trim() || !address.trim() || !city.trim() || !state.trim()) {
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
  
    const checkoutData = {
      email: email.trim(),
      total: total,
      userId: user?.uid || 'guest',
      deliveryInfo: { name: name.trim(), address: address.trim(), city: city.trim(), state: state.trim() },
      cartItems: cartItems.map(item => ({ 
        id: item.product.id,
        name: item.product.name,
        price: item.overridePrice !== undefined ? item.overridePrice : item.product.price,
        quantity: item.quantity,
        size: item.size,
      })),
    };

    try {
      const response = await fetch('/api/paystack', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(checkoutData),
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      if (data.authorization_url) {
        // We don't clear the cart here yet, we wait for successful verification
        router.push(data.authorization_url);
      } else {
        throw new Error('Could not retrieve payment URL.');
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Payment Initialization Failed',
        description: error.message || 'Could not connect to payment gateway.',
      });
      setIsSubmitting(false);
    }
  };

  const handleDummyPayment = async () => {
     if (!validateForm()) {
      return;
    }
    setIsSubmitting(true);
    const checkoutData = {
      email: email.trim(),
      total: total,
      userId: user?.uid || 'guest',
      deliveryInfo: { name: name.trim(), address: address.trim(), city: city.trim(), state: state.trim() },
      cartItems: cartItems.map(item => ({ 
        id: item.product.id,
        name: item.product.name,
        price: item.overridePrice !== undefined ? item.overridePrice : item.product.price,
        quantity: item.quantity,
        size: item.size,
      })),
    };
    
    try {
        const response = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reference: `demo-${Date.now()}`, checkoutData, isDummy: true }),
        });

        const result = await response.json();
        
        if (response.ok && result.success) {
            const { orderId, orderData } = result;
            
            // Save the order to Firestore
            await setDoc(doc(db, 'orders', orderId), {
              ...orderData,
              orderDate: serverTimestamp(),
            });

            clearCart();
            router.push(`/verify-payment?orderId=${orderId}&status=success`);
        } else {
            throw new Error(result.error || 'Failed to create demo order.');
        }

    } catch(error: any) {
        toast({
            variant: 'destructive',
            title: 'Order Placement Failed',
            description: error.message || 'Could not place the demo order.',
        });
        setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (cartItems.length === 0 && !isSubmitting) {
       router.push('/home');
    }
  }, [cartItems, router, isSubmitting]);

  if (cartItems.length === 0 && !isSubmitting) {
    return null;
  }

  return (
    <div className="container mx-auto max-w-4xl">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => router.back()} 
          className="flex items-center gap-2 font-bold uppercase italic text-xs tracking-widest"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Cart
        </Button>
      </div>
      
      <h1 className="mb-8 text-3xl font-black italic tracking-tighter text-foreground uppercase">
        Checkout
      </h1>
      
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start">
        <Card className="border-none shadow-xl">
          <CardHeader>
            <CardTitle className="text-xl font-bold uppercase italic">Delivery Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name" className="text-[10px] font-bold uppercase tracking-widest">Full Name</Label>
              <Input id="name" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} disabled={isSubmitting} className="font-medium italic"/>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={isSubmitting} className="font-medium italic"/>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="address" className="text-[10px] font-bold uppercase tracking-widest">Street Address</Label>
              <Input id="address" placeholder="123 Giddy Lane" required value={address} onChange={(e) => setAddress(e.target.value)} disabled={isSubmitting} className="font-medium italic"/>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="city" className="text-[10px] font-bold uppercase tracking-widest">City</Label>
                <Input id="city" placeholder="Lagos" required value={city} onChange={(e) => setCity(e.target.value)} disabled={isSubmitting} className="font-medium italic"/>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="state" className="text-[10px] font-bold uppercase tracking-widest">State</Label>
                <Input id="state" placeholder="Lagos" required value={state} onChange={(e) => setState(e.target.value)} disabled={isSubmitting} className="font-medium italic"/>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="flex flex-col gap-8">
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl font-bold uppercase italic">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              {cartItems.map(item => {
                const itemPrice = item.overridePrice !== undefined ? item.overridePrice : item.product.price;
                const itemTotal = itemPrice * (item.quantity || 0);
                return (
                  <div key={`${item.product.id}-${item.size}`} className="flex justify-between text-sm">
                    <span className="font-bold italic uppercase tracking-tight">{item.product.name} ({item.size}) x {item.quantity}</span>
                    <span className="font-black">₦{itemTotal.toLocaleString()}</span>
                  </div>
                );
              })}
              <div className="flex justify-between text-sm text-muted-foreground italic">
                <span>Shipping Fee</span>
                <span>₦{SHIPPING_FEE.toLocaleString()}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-2xl font-black italic tracking-tighter">
                <span>Total</span>
                <span>₦{total.toLocaleString()}</span>
              </div>
            </CardContent>
            <CardFooter>
              {hasPaystackKey ? (
                 <Button onClick={handlePaymentRedirect} className="w-full h-14 text-lg font-black uppercase italic" disabled={isSubmitting}>
                   {isSubmitting ? (<><Loader2 className="mr-2 animate-spin" /> Processing...</>) : (
                     <><CreditCard className="mr-2 h-5 w-5" /> Pay with Paystack</>
                   )}
                 </Button>
              ) : (
                <Button onClick={handleDummyPayment} className="w-full h-14 text-lg font-black uppercase italic" disabled={isSubmitting}>
                  {isSubmitting ? 'Placing Order...' : `Complete Order (Demo)`}
                </Button>
              )}
            </CardFooter>
          </Card>
          {!hasPaystackKey && (
            <div className="p-4 rounded-lg bg-muted/50 border-2 border-dashed border-primary/20 text-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground italic">
                Demo Mode: No real payment processed.
              </p>
              <p className="text-[8px] font-bold uppercase text-muted-foreground/60">
                To enable real payments, update your .env with Paystack keys.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
