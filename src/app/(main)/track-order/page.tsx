'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Search, Package, MapPin, Calendar, CheckCircle2, Loader2, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

const STATUS_STEPS: OrderStatus[] = ['Processing', 'Shipped', 'Delivered'];

export default function TrackOrderPage() {
  const router = useRouter();
  const [orderId, setOrderId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState('');

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setIsLoading(true);
    setError('');
    setOrder(null);

    // Mock tracking logic to match BWS-XXXXXX (6 digits)
    setTimeout(() => {
      if (/^BWS-\d{6}$/.test(orderId.trim().toUpperCase())) {
        setOrder({
          id: orderId.trim().toUpperCase(),
          status: 'Processing',
          date: new Date().toLocaleDateString(),
          address: 'Delivery address provided at checkout',
          items: 2
        });
      } else {
        setError('Order not found. Please ensure your Order ID is in the format BWS-XXXXXX (e.g., BWS-123456).');
      }
      setIsLoading(false);
    }, 1000);
  };

  const currentStepIndex = order ? STATUS_STEPS.indexOf(order.status) : 0;

  return (
    <div className="container mx-auto max-w-2xl">
      <div className="mb-6">
        <Button 
          variant="ghost" 
          onClick={() => router.back()} 
          className="flex items-center gap-2 font-bold uppercase italic text-xs tracking-widest"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
      </div>

      <h1 className="mb-8 text-3xl font-black italic tracking-tighter text-foreground uppercase">
        Track Your Order
      </h1>

      <Card className="mb-8 border-2">
        <CardHeader>
          <CardTitle className="text-xl font-bold uppercase italic">Find Your Drip</CardTitle>
          <CardDescription>
            Enter the 6-digit Order ID sent to your email (e.g., BWS-123456)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleTrack} className="flex gap-2">
            <div className="grid flex-1 gap-2">
              <Label htmlFor="orderId" className="sr-only">Order ID</Label>
              <Input
                id="orderId"
                placeholder="BWS-XXXXXX"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                className="font-mono text-lg uppercase tracking-widest font-black"
                required
              />
            </div>
            <Button type="submit" disabled={isLoading} className="font-bold uppercase italic h-10">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
              Track
            </Button>
          </form>
          {error && <p className="mt-4 text-xs font-bold text-destructive italic uppercase tracking-tight">{error}</p>}
        </CardContent>
      </Card>

      {order && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Card className="border-primary/20 shadow-xl overflow-hidden">
            <CardHeader className="bg-muted/30">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Status for</p>
                  <CardTitle className="text-2xl font-black italic tracking-tighter">{order.id}</CardTitle>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Order Date</p>
                  <p className="font-bold italic">{order.date}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="py-12">
              <div className="relative flex justify-between">
                <div className="absolute left-0 top-5 h-0.5 w-full bg-border" />
                <div 
                  className="absolute left-0 top-5 h-0.5 bg-foreground transition-all duration-1000" 
                  style={{ width: `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%` }}
                />

                {STATUS_STEPS.map((step, index) => {
                  const isActive = index <= currentStepIndex;
                  return (
                    <div key={step} className="relative z-10 flex flex-col items-center">
                      <div
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors duration-500',
                          isActive ? 'border-foreground bg-foreground text-background' : 'border-border bg-background text-muted-foreground'
                        )}
                      >
                        {isActive ? <CheckCircle2 className="h-5 w-5" /> : <Package className="h-5 w-5" />}
                      </div>
                      <p className={cn(
                        'mt-2 text-[10px] font-black uppercase tracking-tight italic',
                        isActive ? 'text-foreground' : 'text-muted-foreground'
                      )}>
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 border-t bg-muted/10 p-6">
              <div className="flex w-full items-start gap-4">
                <MapPin className="mt-1 h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Shipping To</p>
                  <p className="text-sm font-bold italic">{order.address}</p>
                </div>
              </div>
              <div className="flex w-full items-start gap-4">
                <Calendar className="mt-1 h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Estimated Delivery</p>
                  <p className="text-sm font-bold italic">Within 3-5 business days</p>
                </div>
              </div>
            </CardFooter>
          </Card>
          
          <div className="rounded-xl border-2 border-dashed p-8 text-center bg-card shadow-sm">
            <h3 className="text-xl font-black uppercase italic mb-2 tracking-tighter">Want to track easier?</h3>
            <p className="text-sm text-muted-foreground mb-6">Create an account to see your full order history and track every drip automatically.</p>
            <Link href="/signup">
              <Button variant="outline" className="font-bold uppercase italic text-xs tracking-widest border-2 border-foreground h-12 px-8">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
