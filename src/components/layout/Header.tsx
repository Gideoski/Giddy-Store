'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Menu, ShoppingCart } from 'lucide-react';
import { SidebarNav } from './SidebarNav';
import { useCart } from '../providers/CartProvider';

export function Header() {
  const { cartItems } = useCart();
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleLinkClick = () => {
    setIsSheetOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
      <nav className="flex w-full items-center justify-between">
        <div className="flex items-center gap-4">
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="shrink-0">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0">
               <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
               <SidebarNav onLinkClick={handleLinkClick} />
            </SheetContent>
          </Sheet>
          <Link href="/home" className="flex items-center gap-2">
            <div className="relative h-10 w-10 overflow-hidden rounded-full border">
              <Image 
                src="/images/BWS logo.jpeg" 
                alt="BWS Logo" 
                fill
                className="object-cover"
                priority
              />
            </div>
            <span className="animate-text-glow hidden text-xl font-black italic tracking-tighter text-foreground sm:block">
              BORNWITHSWAGGG
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/cart" passHref>
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-6 w-6" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {totalItems}
                </span>
              )}
              <span className="sr-only">Shopping Cart</span>
            </Button>
          </Link>
        </div>
      </nav>
    </header>
  );
}
