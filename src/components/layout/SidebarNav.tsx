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
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { useAdmin } from '@/hooks/use-admin';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';

const navItems = [
  { href: '/home', icon: Home, label: 'Home' },
  { href: '/products', icon: Shirt, label: 'Shop All' },
  { href: '/cart', icon: ShoppingCart, label: 'My Cart' },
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
  const { isAdmin, isLoading } = useAdmin();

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
            <div className="mb-8 flex h-20 items-center px-2">
              <Link href="/home" className="relative h-12 w-full" onClick={onLinkClick}>
                <Image 
                  src="/images/BWS logo.jpeg" 
                  alt="BORNWITHSWAGGG" 
                  fill
                  className="object-contain object-left"
                />
              </Link>
            </div>
            {navItems.map(renderNavItem)}
          </div>
          {!isLoading && isAdmin && (
            <>
              <Separator className="my-4" />
              <div className="grid items-start gap-2 px-4 text-sm font-medium">
                <p className="px-2 text-xs font-semibold uppercase text-muted-foreground">Admin</p>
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
