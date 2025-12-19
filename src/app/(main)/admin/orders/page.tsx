'use client';

import { useEffect, useState } from 'react';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { useAdmin } from '@/hooks/use-admin';
import { collectionGroup, doc, updateDoc, query, orderBy, Timestamp, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Loader2, MoreHorizontal, PackageSearch } from 'lucide-react';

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
  const { isAdmin } = useAdmin();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const ordersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collectionGroup(firestore, 'orders'), orderBy('orderDate', 'desc'));
  }, [firestore]);

  const fetchAllOrders = async () => {
    if (!ordersQuery) return;
    setIsLoading(true);
    try {
      const ordersSnapshot = await getDocs(ordersQuery);
      // Create a map of user IDs to emails
      const userIds = [...new Set(ordersSnapshot.docs.map(d => d.data().userId))];
      const userEmails: Record<string, string> = {};
      if (userIds.length > 0 && firestore) {
        const usersSnapshot = await getDocs(query(collection(firestore, 'users')));
        usersSnapshot.forEach(userDoc => {
          userEmails[userDoc.id] = userDoc.data().email || userDoc.id;
        });
      }
      
      const orders = ordersSnapshot.docs.map(doc => ({
        id: doc.id,
        userId: doc.data().userId,
        userEmail: userEmails[doc.data().userId],
        ...(doc.data() as Omit<Order, 'id' | 'userId' | 'userEmail'>)
      }));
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
  
  useEffect(() => {
    if (isAdmin && firestore) {
      fetchAllOrders();
    }
  }, [isAdmin, firestore]);

  const updateOrderStatus = async (userId: string, orderId: string, status: OrderStatus) => {
    if (!firestore) return;
    const orderRef = doc(firestore, `users/${userId}/orders`, orderId);
    try {
      await updateDoc(orderRef, { status });
      toast({
        title: 'Order Updated',
        description: `Order ${orderId} has been marked as ${status}.`,
      });
      fetchAllOrders(); // Refresh the list
    } catch (error) {
      console.error("Error updating order status:", error);
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: 'Could not update the order status.',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[20rem] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
              <TableRow key={`${order.userId}-${order.id}`}>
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
  );
}
