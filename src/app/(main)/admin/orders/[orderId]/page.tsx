'use client';

import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader2, ArrowLeft, AlertCircle, Banknote, User, MapPin, Package, Phone, Mail } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Badge } from '@/components/ui/badge';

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

const getStatusVariant = (status: OrderStatus) => {
  switch (status) {
    case 'Delivered': return 'secondary';
    case 'Shipped': return 'default';
    case 'Processing': return 'outline';
    case 'Cancelled': return 'destructive';
    default: return 'default';
  }
};

export default function AdminOrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.orderId as string;
  const db = useFirestore();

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
        <h3 className="mt-4 text-xl font-black italic uppercase tracking-tighter">Order Not Found</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground italic font-medium">
          The order could not be located in the database.
        </p>
        <Button onClick={() => router.push('/admin/orders')} className="font-bold uppercase italic">Back to Orders</Button>
      </div>
    );
  }
  
  const totalAmount = order.totalAmount || 0;
  const items = order.items || [];

  return (
    <div className="container mx-auto max-w-5xl space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="rounded-full">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-black italic tracking-tighter uppercase text-foreground">Order Details</h1>
            <p className="text-xs font-mono font-bold text-muted-foreground uppercase tracking-widest">{orderId}</p>
          </div>
        </div>
        <Badge variant={getStatusVariant(order.status)} className="h-8 px-4 font-black uppercase italic tracking-widest text-xs">
          {order.status}
        </Badge>
      </div>
      
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-md overflow-hidden bg-card">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="text-lg font-black italic uppercase tracking-tighter flex items-center gap-2">
                <Package className="h-5 w-5" /> Items Ordered
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {items && items.length > 0 ? (
                <div className="divide-y divide-border">
                  {items.map((item: any, idx: number) => {
                    const price = item.price || 0;
                    const quantity = item.quantity || 0;
                    const itemTotal = price * quantity;
                    return (
                    <div key={idx} className="flex justify-between items-center p-6 hover:bg-muted/5 transition-colors">
                      <div className="space-y-1">
                        <p className="font-black italic uppercase tracking-tight text-foreground">{item.name}</p>
                        <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground uppercase italic">
                           <span>Qty: {quantity}</span>
                           {item.size && <span>• Size: {item.size}</span>}
                           <span>• ₦{price.toLocaleString()} ea</span>
                        </div>
                      </div>
                      <p className="font-black italic text-lg tracking-tighter text-foreground">
                        ₦{itemTotal.toLocaleString()}
                      </p>
                    </div>
                  )})}
                </div>
              ) : (
                <p className="p-8 text-center text-sm text-muted-foreground italic font-medium">No items found for this order.</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-none shadow-md overflow-hidden bg-card">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="text-lg font-black italic uppercase tracking-tighter flex items-center gap-2">
                <User className="h-5 w-5" /> Contact & Delivery
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground italic flex items-center gap-1">
                    <User className="h-3 w-3" /> Customer Name
                  </p>
                  <p className="font-black italic uppercase text-foreground">{order.customerName || 'Guest'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground italic flex items-center gap-1">
                    <Mail className="h-3 w-3" /> Email Address
                  </p>
                  <p className="font-bold text-foreground">{order.email || 'N/A'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground italic flex items-center gap-1">
                    <Phone className="h-3 w-3" /> Phone Number
                  </p>
                  <p className="font-black italic text-foreground text-lg">{order.phoneNumber || 'N/A'}</p>
                </div>
              </div>
              
              <div className="space-y-2 pt-2">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground italic">
                  <MapPin className="h-3 w-3" /> Full Shipping Address
                </div>
                <div className="rounded-lg bg-muted/30 p-4 border border-border/50">
                  <p className="font-medium text-foreground italic leading-relaxed whitespace-pre-wrap">
                    {order.deliveryAddress}
                  </p>
                  {order.phoneNumber && <p className="mt-2 font-bold italic text-foreground">Phone: {order.phoneNumber}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card className="border-none shadow-md overflow-hidden bg-card">
            <CardHeader className="bg-muted/30 border-b">
              <CardTitle className="text-lg font-black italic uppercase tracking-tighter">Financials</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
               <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground italic">
                <span>Order Date</span>
                <span className="text-foreground">{formatDateTime(order.orderDate)}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-baseline pt-2">
                <span className="text-sm font-bold uppercase italic tracking-widest text-muted-foreground">Total Revenue</span>
                <span className="text-3xl font-black italic tracking-tighter text-foreground">₦{totalAmount.toLocaleString()}</span>
              </div>
              <p className="text-[10px] text-muted-foreground font-medium italic text-right">Includes flat-rate shipping (₦6,000)</p>
              
              <Separator className="my-4" />
              
              <div className="space-y-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground italic">Payment Reference</p>
                <div className="flex items-center gap-2 rounded-md bg-muted p-3 border border-border/50">
                   <Banknote className="h-4 w-4 text-primary" />
                   <code className="text-[10px] font-mono font-bold flex-1 break-all uppercase">{order.paymentReference || 'N/A'}</code>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
