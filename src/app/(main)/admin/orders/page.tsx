'use client';

import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, ShieldX, PackageSearch, MoreHorizontal } from 'lucide-react';
import { collectionGroup, query, orderBy, Timestamp, doc, updateDoc } from 'firebase/firestore';
import { useAdmin } from '@/hooks/use-admin';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
const ALL_STATUSES: OrderStatus[] = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

type Order = {
  id: string; // Document ID from Firestore
  userId: string;
  orderDate: Timestamp;
  totalAmount: number;
  status: OrderStatus;
  deliveryAddress: string;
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
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();
  const firestore = useFirestore();
  const { toast } = useToast();

  const ordersQuery = useMemoFirebase(() => {
    if (!firestore || !isAdmin) return null;
    return query(collectionGroup(firestore, 'orders'), orderBy('orderDate', 'desc'));
  }, [firestore, isAdmin]);

  const { data: orders, isLoading: isOrdersLoading } = useCollection<Order>(ordersQuery);
  
  const handleStatusChange = async (orderId: string, userId: string, newStatus: OrderStatus) => {
    if (!firestore) return;
    const orderDocRef = doc(firestore, `users/${userId}/orders`, orderId);
    
    updateDoc(orderDocRef, { status: newStatus })
      .then(() => {
        toast({
          title: 'Status Updated',
          description: `Order status has been updated to ${newStatus}.`,
        });
      })
      .catch((err) => {
        console.error("Failed to update status: ", err);
        const permissionError = new FirestorePermissionError({
            path: orderDocRef.path,
            operation: 'update',
            requestResourceData: { status: newStatus }
        });
        errorEmitter.emit('permission-error', permissionError);
        // This toast is redundant if the global error handler shows an overlay, but good for UX.
        toast({
          variant: 'destructive',
          title: 'Update Failed',
          description: 'Could not update order status. Check your permissions.',
        });
      });
  };

  const isLoading = isAdminLoading || (isAdmin && isOrdersLoading);

  if (isLoading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-destructive/50 bg-destructive/10 p-12 text-center text-destructive">
        <ShieldX className="mx-auto h-12 w-12" />
        <h3 className="mt-4 text-xl font-semibold">Access Denied</h3>
        <p className="mb-4 mt-2 text-sm">
          You do not have permission to view this page.
        </p>
      </div>
    );
  }

  if (!isOrdersLoading && (!orders || orders.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        <PackageSearch className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-xl font-semibold">No Orders Found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          There are no orders to display at this time.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Manage All Orders</CardTitle>
          <CardDescription>
            View all user orders and update their fulfillment status.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>User ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="w-[100px] text-center">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders &&
                orders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="max-w-xs truncate font-medium">{order.id}</TableCell>
                    <TableCell>{formatDateTime(order.orderDate)}</TableCell>
                    <TableCell className="max-w-[100px] truncate">{order.userId}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">₦{order.totalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-center">
                       <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {ALL_STATUSES.map(status => (
                            <DropdownMenuItem 
                              key={status}
                              onClick={() => handleStatusChange(order.id, order.userId, status)}
                              disabled={order.status === status}
                            >
                              Mark as {status}
                            </DropdownMenuItem>
                          ))}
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
