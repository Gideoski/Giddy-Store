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
  AlertTriangle,
  Inbox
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
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { products } from '@/lib/products';
import { mockOrders, mockCustomers } from '@/lib/mock-data';

const chartData = [
  { name: 'Mon', sales: 0 },
  { name: 'Tue', sales: 0 },
  { name: 'Wed', sales: 0 },
  { name: 'Thu', sales: 0 },
  { name: 'Fri', sales: 0 },
  { name: 'Sat', sales: 0 },
  { name: 'Sun', sales: 0 },
];

export default function AdminDashboardOverview() {
  const router = useRouter();

  const stats = useMemo(() => {
    const totalRevenue = mockOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
    const totalOrders = mockOrders.length;
    const totalCustomers = mockCustomers.length;
    const totalProducts = products.length;

    return [
      { title: 'Total Revenue', value: `₦${totalRevenue.toLocaleString()}`, icon: DollarSign, trend: '0%' },
      { title: 'Total Orders', value: totalOrders.toString(), icon: Package, trend: '0%' },
      { title: 'Total Customers', value: totalCustomers.toString(), icon: Users, trend: '0%' },
      { title: 'Total Products', value: totalProducts.toString(), icon: Shirt, trend: '+0' },
    ];
  }, []);

  const recentOrders = useMemo(() => {
    return mockOrders.slice(0, 4).map(order => ({
      id: order.id,
      customer: order.customerName || 'Customer',
      status: order.status,
      amount: order.totalAmount.toLocaleString(),
      date: order.orderDate instanceof Date ? order.orderDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'
    }));
  }, []);

  // Show products that would need attention if they were low, but for a fresh site they are likely fine.
  // We'll filter to products that have a 'Sold Out' status for mock alerts.
  const inventoryAlerts = useMemo(() => {
    return products.filter(p => p.status === 'Sold Out').map(p => ({
      name: p.name,
      stock: 0,
      category: p.category
    }));
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter text-foreground uppercase">
            Dashboard Overview
          </h1>
          <p className="text-muted-foreground">Everything you need to manage BORNWITHSWAGGG.</p>
        </div>
        <div className="flex items-center gap-2">
           <Button size="sm" onClick={() => router.push('/admin/products')} className="gap-2 font-bold uppercase text-xs">
              <Shirt className="h-4 w-4" /> Manage Shop
           </Button>
        </div>
      </div>

      {/* Stats Cards */}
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
              <div className="mt-1 flex items-center gap-1">
                <span className="text-xs font-bold text-muted-foreground">{stat.trend}</span>
                <span className="text-xs text-muted-foreground italic">vs last month</span>
              </div>
            </CardContent>
            <div className="h-1 w-full bg-foreground/10">
               <div className="h-full bg-foreground" style={{width: '0%'}} />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Sales Chart */}
        <Card className="col-span-full lg:col-span-4 border-none shadow-md bg-card">
          <CardHeader>
            <CardTitle className="text-xl font-black italic uppercase tracking-tighter text-foreground">Sales Revenue</CardTitle>
            <CardDescription>Daily performance for the current week.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2 pt-4">
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--foreground))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--foreground))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: 'hsl(var(--muted-foreground))', fontSize: 12}}
                    tickFormatter={(value) => `₦${value/1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      borderColor: 'hsl(var(--border))',
                      borderRadius: '8px',
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                    }}
                    itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="sales" 
                    stroke="hsl(var(--foreground))" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#salesGradient)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Inventory Alerts */}
        <Card className="col-span-full lg:col-span-3 border-none shadow-md bg-card">
          <CardHeader>
            <CardTitle className="text-xl font-black italic uppercase tracking-tighter text-foreground">Inventory Alerts</CardTitle>
            <CardDescription>Products requiring restock attention.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {inventoryAlerts.length > 0 ? (
                inventoryAlerts.map((item) => (
                  <div key={item.name} className="flex items-center justify-between rounded-xl border border-muted/20 p-4 transition-colors hover:bg-muted/30">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                        <AlertTriangle className="h-5 w-5" />
                      </div>
                      <div className="max-w-[150px]">
                        <p className="font-bold text-sm uppercase tracking-tight text-foreground truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.category}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-destructive font-black border-destructive/20 bg-destructive/5 px-3 py-1 shrink-0">
                      {item.stock} LEFT
                    </Badge>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center bg-muted/5 rounded-xl border-2 border-dashed">
                   <Shirt className="h-8 w-8 text-muted-foreground mb-2 opacity-50" />
                   <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground italic">Inventory is healthy</p>
                </div>
              )}
              <Button 
                variant="ghost" 
                className="w-full text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-muted" 
                onClick={() => router.push('/admin/products')}
              >
                View Full Inventory
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders Table */}
      <Card className="border-none shadow-md bg-card">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-xl font-black italic uppercase tracking-tighter text-foreground">Recent Orders</CardTitle>
            <CardDescription>Latest customer activity on the storefront.</CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 font-bold uppercase text-xs"
            onClick={() => router.push('/admin/orders')}
          >
            Manage All Orders <ArrowUpRight className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          {recentOrders.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow className="border-muted hover:bg-transparent">
                  <TableHead className="font-bold uppercase text-xs tracking-widest text-muted-foreground">Order ID</TableHead>
                  <TableHead className="font-bold uppercase text-xs tracking-widest text-muted-foreground">Customer</TableHead>
                  <TableHead className="font-bold uppercase text-xs tracking-widest text-muted-foreground text-center">Date</TableHead>
                  <TableHead className="font-bold uppercase text-xs tracking-widest text-muted-foreground text-center">Status</TableHead>
                  <TableHead className="font-bold uppercase text-xs tracking-widest text-muted-foreground text-right">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOrders.map((order) => (
                  <TableRow key={order.id} className="cursor-pointer border-muted/50 hover:bg-muted/30 transition-colors" onClick={() => router.push('/admin/orders')}>
                    <TableCell className="font-mono text-xs font-bold text-foreground uppercase">{order.id}</TableCell>
                    <TableCell className="font-bold text-foreground">{order.customer}</TableCell>
                    <TableCell className="text-center text-sm text-muted-foreground">{order.date}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant={order.status === 'Delivered' ? 'secondary' : 'outline'} className={cn(
                        "font-bold uppercase text-[10px] tracking-widest",
                        order.status === 'Delivered' ? "bg-green-100 text-green-700 border-green-200" : 
                        order.status === 'Cancelled' ? "bg-red-100 text-red-700 border-red-200" : ""
                      )}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-black italic text-lg tracking-tighter text-foreground">₦{order.amount}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center">
              <Inbox className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <p className="text-sm text-muted-foreground italic font-medium">No orders have been placed yet.</p>
              <Button onClick={() => router.push('/home')} variant="outline" size="sm" className="mt-4 font-bold uppercase text-xs">Visit Storefront</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
