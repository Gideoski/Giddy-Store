'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, PackageSearch, User, Eye } from 'lucide-react';
import { useState, useEffect } from 'react';
import { mockOrders } from '@/lib/mock-data';

type Order = {
  id: string;
  orderDate: Date;
  totalAmount: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
};

const formatDateTime = (date: Date) => {
  if (!date) return 'N/A';
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const getStatusVariant = (status: Order['status']) => {
  switch (status) {
    case 'Delivered':
      return 'secondary';
    case 'Shipped':
      return 'default';
    case 'Processing':
      return 'outline';
    case 'Cancelled':
      return 'destructive';
    default:
      return 'default';
  }
};

export default function OrderHistoryPage() {
  const { user, isLoading: isUserLoading } = useAuth();
  const router = useRouter();

  // In a real app, this would be a custom hook that fetches data from your API
  const [orders, setOrders] = useState<Order[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);

  useEffect(() => {
    if (user) {
      // Simulate fetching user-specific orders
      setIsOrdersLoading(true);
      setTimeout(() => {
        setOrders(mockOrders.filter(o => o.userId === user.uid).sort((a,b) => b.orderDate.getTime() - a.orderDate.getTime()));
        setIsOrdersLoading(false);
      }, 500);
    } else if (!isUserLoading) {
        setIsOrdersLoading(false);
    }
  }, [user, isUserLoading]);

  const isLoading = isUserLoading || isOrdersLoading;

  const handleViewOrder = (orderId: string) => {
    router.push(`/orders/${orderId}`);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        <User className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-xl font-semibold">Authentication Required</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          Please log in to view your order history.
        </p>
        <Button onClick={() => router.push('/login')}>Login</Button>
      </div>
    );
  }

  if (!isOrdersLoading && (!orders || orders.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        <PackageSearch className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-xl font-semibold">No Orders Yet</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          You haven't placed any orders with us yet.
        </p>
        <Button onClick={() => router.push('/products')}>Start Shopping</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Order History</CardTitle>
          <CardDescription>
            Here is a list of your past orders. Click &quot;View&quot; to see details and track.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="w-[100px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders &&
                orders.map(order => {
                  const totalAmount = order.totalAmount || 0;
                  return (
                  <TableRow key={order.id}>
                    <TableCell className="max-w-xs truncate font-medium">{order.id}</TableCell>
                    <TableCell>{formatDateTime(order.orderDate)}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">₦{totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => handleViewOrder(order.id)}>
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                )})}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
