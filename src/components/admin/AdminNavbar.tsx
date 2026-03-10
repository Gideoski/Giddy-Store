'use client';

import { Search, Bell, Plus, Package, UserPlus, Info } from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';

export function AdminNavbar() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const notifications = [
    { id: 1, title: 'New Order', description: 'Order #BWS-123456 received', icon: Package, time: '2m ago' },
    { id: 2, title: 'Customer Signup', description: 'Jane Doe joined the family', icon: UserPlus, time: '15m ago' },
    { id: 3, title: 'System Update', description: 'Store maintenance scheduled', icon: Info, time: '1h ago' },
  ];

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-8">
      <div className="flex w-96 items-center gap-4">
        <div className="relative w-full">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search dashboard..."
            className="w-full bg-background pl-9 border-none bg-muted/50 focus-visible:ring-1"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          size="sm"
          className="hidden sm:flex items-center gap-2 font-bold uppercase text-xs"
          onClick={() => router.push('/admin/products')}
        >
          <Plus className="h-4 w-4" />
          Quick Add
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 flex h-2 w-2 rounded-full bg-foreground animate-pulse" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 p-0">
            <DropdownMenuLabel className="p-4 font-black italic uppercase tracking-tighter">Notifications</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <div className="max-h-64 overflow-y-auto">
              {notifications.map((n) => (
                <DropdownMenuItem key={n.id} className="flex items-start gap-4 p-4 cursor-pointer hover:bg-muted/50 transition-colors">
                  <div className="mt-1 h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <n.icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-bold uppercase tracking-tight">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.description}</p>
                    <p className="text-[10px] text-muted-foreground/60 italic">{n.time}</p>
                  </div>
                </DropdownMenuItem>
              ))}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="p-4 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground justify-center hover:text-foreground">
              View All Alerts
            </DropdownMenuItem>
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
                <p className="text-sm font-black italic uppercase tracking-tighter">Admin User</p>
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
