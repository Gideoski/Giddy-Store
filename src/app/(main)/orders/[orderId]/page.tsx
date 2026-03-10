'use client';

import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader2, Package, ArrowLeft, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

const formatDateTime = (date: any) => {
  if (!date) return 'N/A';
  const d = date.toDate ? date.toDate() : new Date(date);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const STATUS_STEPS: OrderStatus[] = ['Processing', 'Shipped', 'Delivered'];

function OrderTracker({ currentStatus }: { currentStatus?: OrderStatus }) {
  if (currentStatus === 'Cancelled') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-destructive">
        <AlertCircle className="h-5 w-5" />
        <p className="font-medium">This order has been cancelled.</p>
      </div>
    );
  }
  
  const currentStepIndex = currentStatus ? STATUS_STEPS.indexOf(currentStatus) : 0;

  return (
    <div className="flex items-center justify-between">
      {STATUS_STEPS.map((step, index) => {
        const isActive = index <= currentStepIndex;
        return (
          <div key={step} className="flex flex-col items-center text-center">
            <div
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-full border-2',
                isActive ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-muted text-muted-foreground'
              )}
            >
              <Package className="h-5 w-5" />
            </div>
            <p className={cn('mt-2 text-sm font-medium', isActive ? 'text-foreground' : 'text-muted-foreground')}>{step}</p>
          </div>
        );
      })}
    </div>
  );
}

export default function OrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const db = useFirestore();
  const orderId = params.orderId as string;

  const orderRef = useMemoFirebase(() => {
    if (!db || !orderId) return null;
    return doc(db, 'orders', orderId);
  }, [db, orderId]);

  const { data: order, isLoading } = useDoc(orderRef);

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
        <h3 className="mt-4 text-xl font-semibold">Order Not Found</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          The order you are looking for does not exist or you do not have permission to view it.
        </p>
        <Button onClick={() => router.push('/orders')}>Back to Orders</Button>
      </div>
    );
  }

  const totalAmount = order.totalAmount || 0;
  const items = order.items || [];
  
  return (
    <div className="container mx-auto max-w-4xl">
      <div className="mb-6 flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Order Details</h1>
      </div>
      
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Track Order</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTracker currentStatus={order.status} />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Items Ordered</CardTitle>
            </CardHeader>
            <CardContent>
              {items && items.length > 0 ? (
                <ul className="divide-y divide-border">
                  {items.map((item: any, idx: number) => {
                    const price = item.price || 0;
                    const quantity = item.quantity || 0;
                    const itemTotal = price * quantity;
                    return (
                    <li key={idx} className="flex justify-between py-4">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">Quantity: {quantity} {item.size ? `| Size: ${item.size}` : ''}</p>
                      </div>
                      <p className="font-medium">
                        ₦{itemTotal.toLocaleString()}
                      </p>
                    </li>
                  )})}
                </ul>
              ) : (
                <p className="py-4 text-center text-sm text-muted-foreground">No items found for this order.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
              <CardDescription>Order ID: {order.id}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
               <div className="flex justify-between text-sm">
                <span>Order Date</span>
                <span>{formatDateTime(order.orderDate)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm font-medium">
                <span>Total Amount</span>
                <span>₦{totalAmount.toLocaleString()}</span>
              </div>
              <Separator />
              <div>
                <h4 className="mb-2 text-sm font-medium">Shipping Address</h4>
                <p className="text-sm text-muted-foreground">{order.deliveryAddress}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
