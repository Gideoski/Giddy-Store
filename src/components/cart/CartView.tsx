'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/providers/CartProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const SHIPPING_FEE = 6000;

export function CartView() {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const subtotal = getCartTotal();
  const total = subtotal + SHIPPING_FEE;
  const { user } = useAuth();
  const router = useRouter();
  const [isAuthDialogOpen, setIsAuthDialogOpen] = useState(false);

  const handleCheckout = () => {
    if (user) {
      router.push('/checkout');
    } else {
      setIsAuthDialogOpen(true);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-xl font-semibold">Your cart is empty</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          You have no items in your shopping cart.
        </p>
        <Link href="/products" passHref>
          <Button>Continue Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3 lg:items-start">
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Your Cart ({cartItems.length} items)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-border">
              {cartItems.map((item, index) => {
                const imageId = item.product.imageId || (item.product.imageIds && item.product.imageIds[0]);
                const placeholder = PlaceHolderImages.find(p => p.id === imageId);
                const itemPrice = item.product.price || 0;
                const itemTotal = itemPrice * (item.quantity || 0);

                return (
                  <li key={`${item.product.id}-${item.size}-${index}`} className="flex items-center gap-4 p-4">
                    <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md">
                      {placeholder && (
                        <Image
                          src={placeholder.imageUrl}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          data-ai-hint={placeholder.imageHint}
                        />
                      )}
                    </div>
                    <div className="flex-grow">
                      <p className="font-bold uppercase italic whitespace-pre-wrap">{item.product.name}</p>
                      {item.size && (
                        <p className="text-xs font-medium text-muted-foreground">Size: <span className="text-foreground">{item.size}</span></p>
                      )}
                      <p className="text-sm text-muted-foreground font-semibold italic">₦{itemPrice.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="icon" variant="outline" onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.size)}>
                        <Minus className="h-4 w-4" />
                      </Button>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateQuantity(item.product.id, parseInt(e.target.value, 10) || 0, item.size)}
                        className="h-9 w-14 text-center font-bold"
                      />
                      <Button size="icon" variant="outline" onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.size)}>
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="w-24 text-right font-black italic">₦{itemTotal.toLocaleString()}</p>
                    <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={() => removeFromCart(item.product.id, item.size)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold">₦{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-black italic text-foreground">₦{SHIPPING_FEE.toLocaleString()}</span>
            </div>
            <Separator />
            <div className="flex justify-between text-xl font-black italic">
              <span>Total</span>
              <span>₦{total.toLocaleString()}</span>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleCheckout} className="w-full h-12 text-lg font-bold uppercase italic">
              Proceed to Checkout
            </Button>
          </CardFooter>
        </Card>
      </div>

      <Dialog open={isAuthDialogOpen} onOpenChange={setIsAuthDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter text-center">Checkout Options</DialogTitle>
            <DialogDescription className="text-center">
              Choose how you would like to proceed with your order.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <Button onClick={() => router.push('/checkout')} className="w-full h-12 font-bold uppercase italic">
              Continue as Guest
            </Button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">Or</span>
              </div>
            </div>
            <Button variant="outline" onClick={() => router.push('/login?redirect=/checkout')} className="w-full h-12 font-bold uppercase italic border-2 border-foreground">
              Login to Account
            </Button>
            <Button variant="ghost" onClick={() => router.push('/signup?redirect=/checkout')} className="w-full h-12 font-bold uppercase italic hover:bg-muted">
              Create New Account
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
