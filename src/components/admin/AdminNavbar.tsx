'use client';

import { useMemo } from 'react';
import { Bell, Search, Package, MessageSquare } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';

export function AdminNavbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const db = useFirestore();

  // Fetch recent feedback
  const feedbackQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'feedback'), orderBy('submissionDate', 'desc'), limit(3));
  }, [db]);
  const { data: recentFeedback } = useCollection(feedbackQuery);

  // Fetch recent orders
  const ordersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'orders'), orderBy('orderDate', 'desc'), limit(3));
  }, [db]);
  const { data: recentOrders } = useCollection(ordersQuery);

  // Combine into notifications
  const notifications = useMemo(() => {
    const list = [];
    
    if (recentOrders) {
      recentOrders.forEach(order => {
        list.push({
          id: order.id,
          title: `New Order: ${order.id}`,
          description: `₦${(order.totalAmount || 0).toLocaleString()} - ${order.status}`,
          icon: Package,
          time: order.orderDate?.toDate ? order.orderDate.toDate().toLocaleTimeString() : 'Recently',
          link: `/admin/orders`
        });
      });
    }

    if (recentFeedback) {
      recentFeedback.forEach(f => {
        list.push({
          id: f.id,
          title: 'New Feedback',
          description: f.message.substring(0, 40) + '...',
          icon: MessageSquare,
          time: new Date(f.submissionDate).toLocaleTimeString(),
          link: '/admin/feedback'
        });
      });
    }

    return list.sort((a, b) => 0.5 - Math.random()); // Randomish mix for now or could sort by date
  }, [recentFeedback, recentOrders]);

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-8">
      <div className="flex w-96 items-center gap-4">
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search dashboard..."
            className="w-full bg-background pl-9 border-none bg-muted/50 focus-visible:ring-1 font-medium"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && (
                <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-foreground animate-pulse" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <DropdownMenuLabel className="p-4 font-black italic uppercase tracking-tighter">Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="max-h-64 overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map((n) => (
                  <DropdownMenuItem 
                    key={n.id} 
                    className="flex items-start gap-4 p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => router.push(n.link)}
                  >
                    <div className="mt-1 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <n.icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-bold uppercase tracking-tight">{n.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{n.description}</p>
                      <p className="text-[10px] text-muted-foreground/60 italic">{n.time}</p>
                    </div>
                  </DropdownMenuItem>
                ))
              ) : (
                <div className="p-8 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground italic">
                  No new alerts
                </div>
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full border-2 border-foreground/10 p-0 overflow-hidden">
              <Avatar className="h-full w-full">
                <AvatarImage src="" alt="Admin" />
                <AvatarFallback className="bg-primary text-primary-foreground font-black italic tracking-tighter">BWS</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-black italic uppercase tracking-tighter">Administrator</p>
                <p className="text-xs leading-none text-muted-foreground text-wrap break-all">{user?.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="font-bold uppercase text-xs tracking-widest cursor-pointer" onClick={() => router.push('/admin/settings')}>Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive font-bold uppercase text-xs tracking-widest cursor-pointer" onClick={() => logout()}>Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
