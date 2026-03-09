'use client';

import { ProductCard } from '@/components/products/ProductCard';
import { products } from '@/lib/products';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function HomePage() {
  const featuredProducts = products.slice(0, 6); // Show first 6 as featured

  return (
    <div className="container mx-auto space-y-12">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center py-16 text-center border-b border-muted/50 pb-20">
        <h1 className="text-5xl font-black italic tracking-tighter text-foreground sm:text-8xl mb-6 uppercase animate-text-glow">
          BORNWITHSWAGGG
        </h1>
        <p className="max-w-[600px] text-muted-foreground mb-10 font-medium italic text-lg">
          Premium streetwear and urban fashion designed for those who define the culture.
        </p>
        <Link href="/products" passHref>
          <Button size="lg" className="h-16 px-10 text-2xl font-black italic uppercase tracking-widest transition-all hover:scale-105 shadow-xl hover:shadow-primary/20">
            Shop Now <ArrowRight className="ml-3 h-8 w-8" />
          </Button>
        </Link>
      </section>

      {/* Featured Products */}
      <div>
        <div className="flex items-center justify-between mb-8 border-l-4 border-primary pl-4">
          <h2 className="text-3xl font-black italic tracking-tighter text-foreground uppercase">
            Featured Products
          </h2>
          <Link href="/products" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4">
            View All
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
