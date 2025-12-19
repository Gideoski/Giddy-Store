'use client';

import { useMemo, useState } from 'react';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { useAdmin } from '@/hooks/use-admin';
import { collection, doc, getDocs, updateDoc, query, orderBy, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Loader2, MoreHorizontal, ShieldAlert, PackageSearch } from 'lucide-react';
import { useRouter } from 'next/navigation';

type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

type Order = {
  id: string;
  userId: string;
  userEmail?: string;
  orderDate: Timestamp;
  totalAmount: number;
  status: OrderStatus;
};

const formatDateTime = (timestamp: Timestamp) => {
  if (!timestamp) return 'N/A';
  return timestamp.toDate().toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getStatusVariant = (status: Order['status']) => {
  switch (status) {
    case 'Delivered': return 'secondary';
    case 'Shipped': return 'default';
    case 'Processing': return 'outline';
    case 'Cancelled': return 'destructive';
    default: return 'default';
  }
};

export default function AdminOrdersPage() {
  const { isAdmin, isAuthLoading: isAdminLoading } = useAdmin();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAllOrders = async () => {
    if (!firestore) return;
    setIsLoading(true);
    try {
      const usersSnapshot = await getDocs(collection(firestore, 'users'));
      const orders: Order[] = [];
      for (const userDoc of usersSnapshot.docs) {
        const userEmail = userDoc.data().email;
        const ordersQuery = query(collection(userDoc.ref, 'orders'), orderBy('orderDate', 'desc'));
        const ordersSnapshot = await getDocs(ordersQuery);
        ordersSnapshot.forEach(orderDoc => {
          orders.push({ 
            id: orderDoc.id, 
            userId: userDoc.id,
            userEmail, 
            ...(orderDoc.data() as Omit<Order, 'id' | 'userId'>) 
          });
        });
      }
      // Sort all orders by date descending
      orders.sort((a, b) => b.orderDate.toMillis() - a.orderDate.toMillis());
      setAllOrders(orders);
    } catch (error) {
      console.error("Error fetching all orders:", error);
      toast({
        variant: 'destructive',
        title: 'Error Fetching Orders',
        description: 'Could not retrieve orders. Check console for details.',
      });
    }
    setIsLoading(false);
  };
  
  useMemo(() => {
    if (!isAdminLoading && isAdmin && firestore) {
      fetchAllOrders();
    }
  }, [isAdmin, isAdminLoading, firestore]);

  const updateOrderStatus = async (userId: string, orderId: string, status: OrderStatus) => {
    if (!firestore) return;
    const orderRef = doc(firestore, `users/${userId}/orders`, orderId);
    try {
      await updateDoc(orderRef, { status });
      toast({
        title: 'Order Updated',
        description: `Order ${orderId} has been marked as ${status}.`,
      });
      // Refresh the list to show the change
      fetchAllOrders();
    } catch (error) {
      console.error("Error updating order status:", error);
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not update the order status.',
      });
    }
  };

  if (isAdminLoading || isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-destructive/50 bg-destructive/10 p-12 text-center text-destructive">
        <ShieldAlert className="mx-auto h-12 w-12" />
        <h3 className="mt-4 text-xl font-semibold">Access Denied</h3>
        <p className="mb-4 mt-2 text-sm">
          You do not have permission to view this page.
        </p>
        <Button onClick={() => router.push('/home')} variant="destructive">
          Return to Homepage
        </Button>
      </div>
    );
  }

  if (allOrders.length === 0) {
    return (
       <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        <PackageSearch className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-xl font-semibold">No Orders Found</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          There are currently no orders from any users.
        </p>
      </div>
    )
  }

  return (
    <div className="container mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>All User Orders</CardTitle>
          <CardDescription>
            View and manage all orders placed across the platform.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="w-[100px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allOrders.map(order => (
                <TableRow key={order.id}>
                  <TableCell className="max-w-xs truncate font-medium">{order.userEmail || order.userId}</TableCell>
                   <TableCell className="font-mono text-xs">{order.id}</TableCell>
                  <TableCell>{formatDateTime(order.orderDate)}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">₦{order.totalAmount.toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => updateOrderStatus(order.userId, order.id, 'Processing')}>Mark as Processing</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => updateOrderStatus(order.userId, order.id, 'Shipped')}>Mark as Shipped</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => updateOrderStatus(order.userId, order.id, 'Delivered')}>Mark as Delivered</DropdownMenuItem>
                         <DropdownMenuItem onClick={() => updateOrderStatus(order.userId, order.id, 'Cancelled')} className="text-destructive">Cancel Order</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
