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
  { href: '/login', icon: User, label: 'Account' },
  { href: '/settings', icon: Settings, label: 'Settings' },
  { href: '/feedback', icon: MessageSquare, label: 'Feedback' },
  { href: '/help', icon: HelpCircle, label: 'Help' },
];

interface SidebarNavProps {
  onLinkClick?: () => void;
}

export function SidebarNav({ onLinkClick }: SidebarNavProps) {
  const pathname = usePathname();

  const commonNav = (
    <nav className="grid items-start gap-2 px-4 text-sm font-medium">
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

  return (
    <>
      {/* Mobile Nav displayed in Sheet */}
      <div className="md:hidden">
        {commonNav}
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden h-full border-r bg-card md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <div className="flex h-16 items-center border-b px-6">
            <Link href="/home" className="flex items-center gap-2 font-semibold" onClick={onLinkClick}>
              <em className="font-headline text-lg">ShopWithGiddy📚</em>
            </Link>
          </div>
          {commonNav}
        </div>
      </aside>
    </>
  );
}
