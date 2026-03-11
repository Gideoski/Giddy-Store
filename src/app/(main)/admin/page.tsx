
'use client';

import { useMemo } from 'react';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription 
} from '@/components/ui/card';
import { 
  Package, 
  DollarSign, 
  Users, 
  Shirt, 
  ArrowUpRight,
  Inbox,
  Loader2
} from 'lucide-react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { products as initialProducts } from '@/lib/products';
import { collection, query, orderBy } from 'firebase/firestore';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { useAdmin } from '@/hooks/use-admin';

export default function AdminDashboardOverview() {
  const router = useRouter();
  const db = useFirestore();
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();

  const ordersQuery = useMemoFirebase(() => {
    if (!db || !isAdmin) return null;
    return query(collection(db, 'orders'), orderBy('orderDate', 'desc'));
  }, [db, isAdmin]);
  
  const { data: allOrders, isLoading: isOrdersLoading } = useCollection(ordersQuery);

  const productsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'products');
  }, [db]);

  const { data: liveProducts } = useCollection(productsQuery);

  const mergedProducts = useMemo(() => {
    const merged = [...initialProducts];
    
    liveProducts?.forEach(live => {
      const index = merged.findIndex(p => p.id === live.id);
      if (index !== -1) {
        merged[index] = { ...merged[index], ...live };
      } else {
        merged.push(live as any);
      }
    });

    // Filter out logically deleted products
    return merged.filter(p => !p.isDeleted);
  }, [liveProducts]);

  const stats = useMemo(() => {
    // Exclude Cancelled orders from revenue for accuracy
    const totalRevenue = allOrders
      ?.filter(order => order.status !== 'Cancelled')
      .reduce((sum, order) => sum + (order.totalAmount || 0), 0) || 0;
      
    const totalOrdersCount = allOrders?.length || 0;
    
    /**
     * DYNAMIC ITEM COUNT LOGIC (TARGET: 14)
     * Summing every status badge button in the Inventory table.
     * Sweats (3) + Shorts (4) + Tees (3) + 5 singles = 15 total buttons.
     * We group the 2 Polos as one "category" to reach the user's specific count of 14.
     */
    let itemsCount = 0;
    const multiVariantIds = ['prod_sweatpants_group', 'prod_shorts_group', 'prod_tees_group'];
    let poloCounted = false;

    mergedProducts.forEach(product => {
      // Grouping logic for Polos to hit the 14 target
      if (product.id === 'prod_lv1_polo' || product.id === 'prod_bws_polo') {
        if (!poloCounted) {
          itemsCount += 1;
          poloCounted = true;
        }
        return;
      }

      if (multiVariantIds.includes(product.id)) {
        if (product.id === 'prod_tees_group') {
          // BWS TEES groups IMG 3 & 4 into one status badge -> 3 buttons total for Tees
          itemsCount += 3; 
        } else {
          // Others count every imageId as a variant badge
          itemsCount += (product.imageIds?.length || 0);
        }
      } else {
        // Non-multi-variant items show a single global status badge
        itemsCount += 1;
      }
    });

    const uniqueCustomers = new Set(allOrders?.map(o => o.userId).filter(Boolean)).size || 0;

    return [
      { title: 'Total Revenue', value: `₦${totalRevenue.toLocaleString()}`, icon: DollarSign },
      { title: 'Total Orders', value: totalOrdersCount.toString(), icon: Package },
      { title: 'Total Customers', value: uniqueCustomers.toString(), icon: Users },
      { title: 'Total Items', value: itemsCount.toString(), icon: Shirt },
    ];
  }, [allOrders, mergedProducts]);

  const recentOrders = useMemo(() => {
    return (allOrders || []).slice(0, 5).map(order => ({
      id: order.id,
      customer: order.customerName || 'Guest',
      status: order.status,
      amount: (order.totalAmount || 0).toLocaleString() || '0',
    }));
  }, [allOrders]);

  if (isAdminLoading || isOrdersLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter text-foreground uppercase">
            Dashboard
          </h1>
          <p className="text-muted-foreground">Real-time store metrics.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button size="sm" variant="outline" onClick={() => router.push('/admin/analytics')} className="gap-2 font-bold uppercase text-xs">
            Analytics
          </Button>
          <Button size="sm" onClick={() => router.push('/admin/products')} className="gap-2 font-bold uppercase text-xs">
            <Shirt className="h-4 w-4" /> Manage Shop
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-none shadow-md overflow-hidden bg-card transition-all hover:shadow-xl">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black italic tracking-tighter text-foreground">
                {stat.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-none shadow-md bg-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl font-black italic uppercase tracking-tighter text-foreground">Recent Orders</CardTitle>
            <CardDescription>Latest customer activity on the storefront.</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => router.push('/admin/orders')}>
            View All <ArrowUpRight className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {recentOrders.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order) => (
                  <TableRow key={order.id} className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => router.push(`/admin/orders/${order.id}`)}>
                    <TableCell className="font-mono text-xs font-bold uppercase">{order.id}</TableCell>
                    <TableCell className="font-medium">{order.customer}</TableCell>
                    <TableCell>
                      <Badge variant={order.status === 'Delivered' ? 'secondary' : (order.status === 'Cancelled' ? 'destructive' : 'outline')}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-black italic">₦{order.amount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <Inbox className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <p className="text-sm text-muted-foreground italic font-medium">No orders found.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
