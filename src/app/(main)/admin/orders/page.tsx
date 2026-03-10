
'use client';

import { useState } from 'react';
import { useAdmin } from '@/hooks/use-admin';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { Loader2, MoreHorizontal, PackageSearch, Eye, Trash2, AlertTriangle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle 
} from '@/components/ui/alert-dialog';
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
  const [orderToDelete, setOrderToDelete] = useState<any | null>(null);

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

  const handleDeleteConfirm = () => {
    if (!orderToDelete) return;
    const orderRef = doc(db, 'orders', orderToDelete.id);
    deleteDocumentNonBlocking(orderRef);
    toast({
        title: 'Order Removed',
        description: `The order record ${orderToDelete.id} has been deleted.`,
        variant: "destructive"
    });
    setOrderToDelete(null);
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
    <div className="space-y-6">
      <Card className="border-none shadow-md bg-card">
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
                        <DropdownMenuItem className="font-bold uppercase text-[10px] cursor-pointer" onClick={() => updateOrderStatus(order.id, 'Processing')}>Mark as Processing</DropdownMenuItem>
                        <DropdownMenuItem className="font-bold uppercase text-[10px] cursor-pointer" onClick={() => updateOrderStatus(order.id, 'Shipped')}>Mark as Shipped</DropdownMenuItem>
                        <DropdownMenuItem className="font-bold uppercase text-[10px] cursor-pointer" onClick={() => updateOrderStatus(order.id, 'Delivered')}>Mark as Delivered</DropdownMenuItem>
                        <DropdownMenuItem className="font-bold uppercase text-[10px] cursor-pointer" onClick={() => updateOrderStatus(order.id, 'Cancelled')} >Cancel Order</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="font-bold uppercase text-[10px] cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10" 
                          onSelect={(e) => {
                            e.preventDefault();
                            setOrderToDelete(order);
                          }}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete Order
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )})}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={!!orderToDelete} onOpenChange={(open) => { if (!open) setOrderToDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <div className="flex items-center gap-3 text-destructive mb-2">
              <AlertTriangle className="h-6 w-6" />
              <AlertDialogTitle className="font-black italic uppercase tracking-tighter text-2xl">Delete Order?</AlertDialogTitle>
            </div>
            <AlertDialogDescription className="font-medium">
              Are you sure you want to delete order <span className="font-bold italic uppercase">"{orderToDelete?.id}"</span>? 
              This action cannot be undone and will permanently remove this record from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="font-bold uppercase italic">Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteConfirm}
              className="bg-destructive hover:bg-destructive/90 font-bold uppercase italic"
            >
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
