'use client';

import { useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader2, ArrowLeft, AlertCircle, Banknote } from 'lucide-react';
import { useAdmin } from '@/hooks/use-admin';
import { mockOrders } from '@/lib/mock-data';

// Note: In a real app, you would fetch a single order by ID from your API
const getMockOrderById = (orderId?: string) => {
  if (!orderId) return undefined;
  return mockOrders.find(o => o.id === orderId);
};

const getMockOrderItems = (orderId?: string) => {
  if (!orderId) return [];
  // For simplicity, returning a static list. In a real app, this would be specific to the order.
  return [
    { id: 'item1', productName: 'Hardcover Notebooks (3-Pack)', quantity: 1, unitPrice: 23985.00 },
    { id: 'item2', productName: 'Premium Ballpoint Pens (12-Pack)', quantity: 2, unitPrice: 12750.00 },
  ];
};

type Order = {
  id: string;
  orderDate: Date;
  totalAmount: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  deliveryAddress: string;
  userId: string;
  paymentReference?: string;
};

type OrderItem = {
  id: string;
  productName: string;
  quantity: number;
  unitPrice: number;
};

const formatDateTime = (date: Date) => {
  if (!date) return 'N/A';
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function AdminOrderDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const orderId = params.orderId as string;
  const userId = searchParams.get('userId');

  const { isAdmin, isLoading: isAdminLoading } = useAdmin();
  
  // Mock fetching data
  const order = useMemo(() => getMockOrderById(orderId), [orderId]);
  const items = useMemo(() => getMockOrderItems(orderId), [orderId]);
  const isOrderLoading = false;
  const areItemsLoading = false;

  const isLoading = isAdminLoading || isOrderLoading;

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
          The order could not be found or you do not have permission to view it.
        </p>
        <Button onClick={() => router.push('/admin')}>Back to Admin Dashboard</Button>
      </div>
    );
  }
  
  const totalAmount = order.totalAmount || 0;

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
          <Card>
            <CardHeader>
              <CardTitle>Items Ordered</CardTitle>
            </CardHeader>
            <CardContent>
              {areItemsLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : items && items.length > 0 ? (
                <ul className="divide-y divide-border">
                  {items.map(item => {
                    const unitPrice = item.unitPrice || 0;
                    const quantity = item.quantity || 0;
                    const itemTotal = unitPrice * quantity;
                    return (
                    <li key={item.id} className="flex justify-between py-4">
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">Quantity: {quantity}</p>
                      </div>
                      <p className="font-medium">
                        ₦{itemTotal.toFixed(2)}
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
              <CardDescription>Order ID: {orderId}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
               <div className="flex justify-between text-sm">
                <span>Customer ID</span>
                <span className="font-mono text-xs">{userId}</span>
              </div>
               <div className="flex justify-between text-sm">
                <span>Order Date</span>
                <span>{formatDateTime(order.orderDate)}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-sm font-medium">
                <span>Total Amount</span>
                <span>₦{totalAmount.toFixed(2)}</span>
              </div>
              <Separator />
              <div>
                <h4 className="mb-2 text-sm font-medium">Shipping Address</h4>
                <p className="text-sm text-muted-foreground">{order.deliveryAddress}</p>
              </div>
               <Separator />
               <div>
                <h4 className="mb-2 text-sm font-medium">Payment Information</h4>
                 <div className="flex items-center gap-2 text-sm text-muted-foreground">
                   <Banknote className="h-4 w-4" />
                   <span className="font-mono text-xs">{order.paymentReference || 'N/A'}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Use this reference to verify the payment with the payment provider.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
