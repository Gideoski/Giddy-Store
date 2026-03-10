'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Home,
  Package,
  Settings,
  ShoppingCart,
  User,
  Shield,
  MessageSquare,
  MessageCircleQuestion,
  Shirt,
  Search,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { useAdmin } from '@/hooks/use-admin';
import { useAuth } from '@/components/providers/AuthProvider';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';

const publicNavItems = [
  { href: '/home', icon: Home, label: 'Home' },
  { href: '/products', icon: Shirt, label: 'Catalog' },
  { href: '/cart', icon: ShoppingCart, label: 'My Cart' },
];

const userNavItems = [
  { href: '/track-order', icon: Search, label: 'Track Order' },
  { href: '/orders', icon: Package, label: 'My Orders' },
];

const adminNavItems = [
  { href: '/admin', icon: Shield, label: 'Admin Dashboard' },
];

const bottomNavItems = [
  { href: '/login', icon: User, label: 'Account' },
  { href: '/settings', icon: Settings, label: 'Settings' },
  { href: '/feedback', icon: MessageSquare, label: 'Feedback' },
  { href: '/help', icon: MessageCircleQuestion, label: 'Support' },
];


interface SidebarNavProps {
  onLinkClick?: () => void;
}

export function SidebarNav({ onLinkClick }: SidebarNavProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { isAdmin, isLoading: isAdminLoading } = useAdmin();

  const renderNavItem = (item: { href: string; icon: React.ElementType; label: string }) => (
    <Link key={item.href} href={item.href} passHref>
      <Button
        variant={pathname.startsWith(item.href) && item.href !== '/home' ? 'secondary' : (pathname === item.href ? 'secondary' : 'ghost')}
        className="w-full justify-start gap-3"
        onClick={onLinkClick}
      >
        <item.icon className="h-5 w-5" />
        {item.label}
      </Button>
    </Link>
  );

  return (
    <ScrollArea className="h-full">
      <nav className="flex h-full flex-col justify-between py-6">
        <div>
          <div className="grid items-start gap-2 px-4 text-sm font-medium">
            <div className="mb-8 flex flex-col items-center justify-center gap-4 px-2">
              <Link href="/home" className="flex flex-col items-center gap-2" onClick={onLinkClick}>
                <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-primary">
                  <Image 
                    src="/images/BWS logo.jpeg" 
                    alt="BWS Logo" 
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="animate-text-glow text-xl font-black italic tracking-tighter text-foreground uppercase">
                  BORNWITHSWAGGG
                </span>
              </Link>
            </div>
            
            {/* Public items visible to everyone */}
            {publicNavItems.map(renderNavItem)}

            {/* User-only items visible only if logged in */}
            {user && (
              <>
                <Separator className="my-2" />
                <p className="px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-1">Account Activity</p>
                {userNavItems.map(renderNavItem)}
              </>
            )}
          </div>
          
          {!isAdminLoading && isAdmin && (
            <>
              <Separator className="my-4" />
              <div className="grid items-start gap-2 px-4 text-sm font-medium">
                <p className="px-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mb-1">Control Center</p>
                {adminNavItems.map(renderNavItem)}
              </div>
            </>
          )}
        </div>

        <div className="grid items-start gap-2 px-4 pt-6 text-sm font-medium">
           <Separator className="my-4" />
          {bottomNavItems.map(renderNavItem)}
        </div>
      </nav>
    </ScrollArea>
  );
}
