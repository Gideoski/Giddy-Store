'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, PackageSearch, User, Eye, ArrowRight } from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy } from 'firebase/firestore';

type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

const formatDateTime = (date: any) => {
  if (!date) return 'N/A';
  // Handle both Firestore Timestamp and ISO strings
  const d = date.toDate ? date.toDate() : new Date(date);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getStatusVariant = (status: OrderStatus) => {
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
  const db = useFirestore();

  // Fetch orders specifically for the logged-in user
  // Simplified query to avoid index requirements while ensuring security rules match
  const ordersQuery = useMemoFirebase(() => {
    if (!db || !user?.uid) return null;
    return query(
      collection(db, 'orders'), 
      where('userId', '==', user.uid)
    );
  }, [db, user?.uid]);
  
  const { data: rawOrders, isLoading: isOrdersLoading } = useCollection(ordersQuery);

  // Sort in memory for the customer view to avoid index requirements
  const orders = (rawOrders || []).sort((a, b) => {
    const dateA = a.orderDate?.toDate ? a.orderDate.toDate() : new Date(a.orderDate);
    const dateB = b.orderDate?.toDate ? b.orderDate.toDate() : new Date(b.orderDate);
    return dateB.getTime() - dateA.getTime();
  });

  const isLoading = isUserLoading || isOrdersLoading;

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card p-12 text-center">
        <User className="mx-auto h-12 w-12 text-muted-foreground opacity-20" />
        <h3 className="mt-4 text-2xl font-black italic uppercase tracking-tighter">Login Required</h3>
        <p className="mb-6 mt-2 text-sm text-muted-foreground font-medium italic">
          Please log in to view your order history.
        </p>
        <Button onClick={() => router.push('/login')} className="font-bold uppercase italic px-8">Login to Account</Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-5xl animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl font-black italic tracking-tighter text-foreground uppercase">My Orders</h1>
        <p className="text-muted-foreground font-medium italic">Your purchase history with BORNWITHSWAGGG.</p>
      </div>

      {!orders || orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card p-20 text-center">
          <PackageSearch className="mx-auto h-16 w-16 text-muted-foreground opacity-10 mb-4" />
          <h3 className="text-2xl font-black italic uppercase tracking-tighter">No Orders Yet</h3>
          <p className="mb-6 mt-2 text-sm text-muted-foreground font-medium italic">
            Your shopping bags are waiting. Start building your collection.
          </p>
          <Button onClick={() => router.push('/products')} className="font-bold uppercase italic px-8 h-12">
            Explore Catalog <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      ) : (
        <Card className="border-none shadow-xl bg-card overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="text-xl font-bold uppercase italic">History</CardTitle>
            <CardDescription className="font-medium italic">
              Showing {orders.length} order{orders.length === 1 ? '' : 's'}.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/10">
                  <TableRow>
                    <TableHead className="font-black uppercase text-[10px] tracking-widest italic">Order ID</TableHead>
                    <TableHead className="font-black uppercase text-[10px] tracking-widest italic">Date</TableHead>
                    <TableHead className="font-black uppercase text-[10px] tracking-widest italic text-center">Status</TableHead>
                    <TableHead className="font-black uppercase text-[10px] tracking-widest italic text-right">Total</TableHead>
                    <TableHead className="w-[100px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map(order => {
                    const totalAmount = order.totalAmount || 0;
                    return (
                      <TableRow key={order.id} className="hover:bg-muted/5 transition-colors group">
                        <TableCell className="font-mono text-xs font-bold tracking-widest text-primary uppercase">
                          {order.id}
                        </TableCell>
                        <TableCell className="text-sm font-medium">
                          {formatDateTime(order.orderDate)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={getStatusVariant(order.status)} className="font-black uppercase italic text-[10px] px-3">
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-black italic text-lg tracking-tighter">
                          ₦{totalAmount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => router.push(`/orders/${order.id}`)}
                            className="font-bold uppercase italic text-[10px] hover:bg-primary hover:text-primary-foreground"
                          >
                            <Eye className="mr-2 h-3 w-3" />
                            Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}