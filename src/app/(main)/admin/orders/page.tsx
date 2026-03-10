'use client';

import { useAdmin } from '@/hooks/use-admin';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Loader2, MoreHorizontal, PackageSearch, Eye, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';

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

export default function AdminOrdersPage() {
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();
  const { toast } = useToast();
  const router = useRouter();
  const db = useFirestore();

  const ordersQuery = useMemoFirebase(() => {
    if (!db || !isAdmin) return null;
    return query(collection(db, 'orders'), orderBy('orderDate', 'desc'));
  }, [db, isAdmin]);
  
  const { data: allOrders, isLoading: isOrdersLoading } = useCollection(ordersQuery);

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const orderRef = doc(db, 'orders', orderId);
    updateDocumentNonBlocking(orderRef, { status });
    toast({
        title: 'Status Updated',
        description: `Order ${orderId} is now ${status}.`,
    });
  };

  const deleteOrder = (orderId: string) => {
    const orderRef = doc(db, 'orders', orderId);
    deleteDocumentNonBlocking(orderRef);
    toast({
        title: 'Order Removed',
        description: `The order record has been successfully deleted.`,
        variant: "destructive"
    });
  };

  const handleViewOrder = (orderId: string, userId: string) => {
    router.push(`/admin/orders/${orderId}?userId=${userId}`);
  };

  if (isAdminLoading || isOrdersLoading) {
    return (
      <div className="flex min-h-[20rem] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!allOrders || allOrders.length === 0) {
    return (
       <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-card p-12 text-center">
        <PackageSearch className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-xl font-bold italic uppercase">No Orders Found</h3>
        <p className="mb-4 mt-2 text-sm text-muted-foreground">
          Your store has no orders yet.
        </p>
      </div>
    )
  }

  return (
    <Card className="border-none shadow-md">
      <CardHeader>
        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Orders</CardTitle>
        <CardDescription>
          Manage customer transactions and shipping updates.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="w-[180px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allOrders.map(order => {
              const totalAmount = order.totalAmount || 0;
              return (
              <TableRow key={order.id}>
                <TableCell className="font-mono text-xs font-bold uppercase tracking-widest">{order.id}</TableCell>
                <TableCell className="font-bold italic uppercase text-xs">{order.customerName || 'Guest'}</TableCell>
                <TableCell className="text-xs">{formatDateTime(order.orderDate)}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(order.status)} className="font-bold uppercase text-[10px]">{order.status}</Badge>
                </TableCell>
                <TableCell className="text-right font-black italic text-foreground">₦{totalAmount.toLocaleString()}</TableCell>
                <TableCell className="text-right space-x-2">
                   <Button variant="outline" size="sm" onClick={() => handleViewOrder(order.id, order.userId || 'guest')} className="font-bold uppercase italic text-[10px]">
                        <Eye className="mr-1 h-3 w-3" />
                        View
                      </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem className="font-bold uppercase text-[10px]" onClick={() => updateOrderStatus(order.id, 'Processing')}>Mark as Processing</DropdownMenuItem>
                      <DropdownMenuItem className="font-bold uppercase text-[10px]" onClick={() => updateOrderStatus(order.id, 'Shipped')}>Mark as Shipped</DropdownMenuItem>
                      <DropdownMenuItem className="font-bold uppercase text-[10px]" onClick={() => updateOrderStatus(order.id, 'Delivered')}>Mark as Delivered</DropdownMenuItem>
                       <DropdownMenuItem className="font-bold uppercase text-[10px]" onClick={() => updateOrderStatus(order.id, 'Cancelled')} >Cancel Order</DropdownMenuItem>
                       <DropdownMenuSeparator />
                       <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full justify-start text-destructive hover:text-destructive font-bold uppercase italic text-[10px]">
                               <Trash2 className="mr-2 h-4 w-4" />
                              Delete Order
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle className="font-black italic uppercase">Confirm Deletion</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently remove this order record. This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="font-bold uppercase italic">Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteOrder(order.id)} className="bg-destructive hover:bg-destructive/90 font-bold uppercase italic">
                                Delete Permanently
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )})}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
