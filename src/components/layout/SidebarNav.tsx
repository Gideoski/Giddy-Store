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
  ShoppingCart,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';

const navItems = [
  { href: '/home', icon: Home, label: 'Home' },
  { href: '/products', icon: BookOpen, label: 'Products' },
  { href: '/cart', icon: ShoppingCart, label: 'Cart' },
  { href: '/orders', icon: Package, label: 'Orders' },
  { href: '/feedback', icon: MessageSquare, label: 'Feedback' },
  { href: '/login', icon: User, label: 'Account' },
  { href: '/settings', icon: Settings, label: 'Settings' },
  { href: '/help', icon: HelpCircle, label: 'Help' },
];

interface SidebarNavProps {
  onLinkClick?: () => void;
}

export function SidebarNav({ onLinkClick }: SidebarNavProps) {
  const pathname = usePathname();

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
    </nav>
  );
}
