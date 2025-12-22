'use client';

import { useEffect, useState } from 'react';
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
import { mockOrders } from '@/lib/mock-data';

type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

type Order = {
  id: string;
  userId: string;
  orderDate: Date;
  totalAmount: number;
  status: OrderStatus;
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
  const { toast } = useToast();
  const router = useRouter();

  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAllOrders = () => {
    // In a real app, this would be an API call. Here we use mock data.
    setIsLoading(true);
    setTimeout(() => {
      setAllOrders(mockOrders.sort((a, b) => b.orderDate.getTime() - a.orderDate.getTime()));
      setIsLoading(false);
    }, 500); // Simulate network delay
  };
  
  useEffect(() => {
    if (isAdmin) {
      fetchAllOrders();
    } else {
        setIsLoading(false);
    }
  }, [isAdmin]);

  const updateOrderStatus = (userId: string, orderId: string, status: OrderStatus) => {
    // This is now a mock update
    console.log(`Updating order ${orderId} for user ${userId} to ${status}`);
    setAllOrders(prevOrders => prevOrders.map(o => o.id === orderId ? { ...o, status } : o));
    toast({
        title: 'Order Updated (Mock)',
        description: `Order ${orderId} has been marked as ${status}.`,
    });
  };

  const deleteOrder = (userId: string, orderId: string) => {
    // This is now a mock delete
    console.log(`Deleting order ${orderId} for user ${userId}`);
    setAllOrders(prevOrders => prevOrders.filter(o => o.id !== orderId));
    toast({
        title: 'Order Deleted (Mock)',
        description: `Order ${orderId} has been removed.`,
    });
  };

  const handleViewOrder = (userId: string, orderId: string) => {
    router.push(`/admin/orders/${orderId}?userId=${userId}`);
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
              <TableHead>Customer ID</TableHead>
              <TableHead>Order ID</TableHead>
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
              <TableRow key={`${order.userId}-${order.id}`}>
                <TableCell className="max-w-xs truncate font-mono text-xs">{order.userId}</TableCell>
                 <TableCell className="font-mono text-xs">{order.id}</TableCell>
                <TableCell>{formatDateTime(order.orderDate)}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                </TableCell>
                <TableCell className="text-right">₦{totalAmount.toFixed(2)}</TableCell>
                <TableCell className="text-right space-x-2">
                   <Button variant="outline" size="sm" onClick={() => handleViewOrder(order.userId, order.id)}>
                        <Eye className="mr-2 h-4 w-4" />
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
                      <DropdownMenuItem onClick={() => updateOrderStatus(order.userId, order.id, 'Processing')}>Mark as Processing</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateOrderStatus(order.userId, order.id, 'Shipped')}>Mark as Shipped</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => updateOrderStatus(order.userId, order.id, 'Delivered')}>Mark as Delivered</DropdownMenuItem>
                       <DropdownMenuItem onClick={() => updateOrderStatus(order.userId, order.id, 'Cancelled')} >Cancel Order</DropdownMenuItem>
                       <DropdownMenuSeparator />
                       <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 w-full justify-start text-destructive hover:text-destructive">
                               <Trash2 className="mr-2 h-4 w-4" />
                              Delete Order
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the order from the database.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteOrder(order.userId, order.id)} className="bg-destructive hover:bg-destructive/90">
                                Delete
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
