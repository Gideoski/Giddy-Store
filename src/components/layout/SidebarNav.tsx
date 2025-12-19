'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  HelpCircle,
  Home,
  MessageSquare,
  Package,
  Settings,
  Shield,
  ShoppingCart,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { useAdmin } from '@/hooks/use-admin';

const navItems = [
  { href: '/home', icon: Home, label: 'Home', admin: false },
  { href: '/products', icon: BookOpen, label: 'Products', admin: false },
  { href: '/cart', icon: ShoppingCart, label: 'Cart', admin: false },
  { href: '/orders', icon: Package, label: 'Orders', admin: false },
  { href: '/feedback', icon: MessageSquare, label: 'Feedback', admin: false },
  { href: '/login', icon: User, label: 'Account', admin: false },
  { href: '/settings', icon: Settings, label: 'Settings', admin: false },
  { href: '/help', icon: HelpCircle, label: 'Help', admin: false },
];

const adminNavItems = [
  { href: '/admin/feedback', icon: Shield, label: 'Admin Feedback' },
];

interface SidebarNavProps {
  onLinkClick?: () => void;
}

export function SidebarNav({ onLinkClick }: SidebarNavProps) {
  const pathname = usePathname();
  const { isAdmin } = useAdmin();

  return (
    <nav className="grid items-start gap-2 px-4 pt-6 text-sm font-medium">
      <div className="mb-4 flex h-16 items-center px-2">
        <Link href="/home" className="flex items-center gap-2 font-semibold" onClick={onLinkClick}>
          <em className="font-headline text-lg">ShopWithGiddy📚</em>
        </Link>
      </div>
      {navItems.map(item => (
        <Link key={item.href} href={item.href} passHref>
          <Button
            variant={pathname === item.href ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-3"
            onClick={onLinkClick}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Button>
        </Link>
      ))}
      {isAdmin && (
        <>
          <div className="my-2 border-t" />
          <h3 className="px-2 py-2 text-xs font-semibold uppercase text-muted-foreground">Admin</h3>
          {adminNavItems.map(item => (
            <Link key={item.href} href={item.href} passHref>
              <Button
                variant={pathname.startsWith(item.href) ? 'secondary' : 'ghost'}
                className="w-full justify-start gap-3"
                onClick={onLinkClick}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Button>
            </Link>
          ))}
        </>
      )}
    </nav>
  );
}
