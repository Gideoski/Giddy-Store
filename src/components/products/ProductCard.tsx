'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Product } from '@/lib/types';
import { ShoppingCart, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  showAddToCart?: boolean;
}

export function ProductCard({ product, showAddToCart = false }: ProductCardProps) {
  const placeholder = PlaceHolderImages.find(p => p.id === product.imageId);
  const price = product.price || 0;
  const isSoldOut = product.status === 'Sold Out';

  return (
    <Link href={`/products/${product.id}`}>
      <Card className={cn(
        "flex h-full flex-col overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
        isSoldOut && "opacity-75"
      )}>
        <CardHeader className="p-0 relative">
          <div className="relative aspect-square w-full">
            {placeholder && (
              <Image
                src={placeholder.imageUrl}
                alt={product.name}
                fill
                className={cn("object-cover", isSoldOut && "grayscale-[0.5]")}
                data-ai-hint={placeholder.imageHint}
              />
            )}
          </div>
          {isSoldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <Badge variant="destructive" className="text-lg font-black italic uppercase scale-125 px-4 py-1">
                Sold Out
              </Badge>
            </div>
          )}
        </CardHeader>
        <CardContent className="flex-grow p-4 pb-2">
          <CardTitle className="mb-1 text-lg font-bold uppercase italic tracking-tighter">
            {product.name}
          </CardTitle>
          <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
        </CardContent>
        <CardFooter className="flex flex-col items-start gap-4 p-4 pt-0">
          <p className="text-xl font-black text-foreground italic">₦{price.toLocaleString()}</p>
          {showAddToCart && (
            <div className="grid w-full grid-cols-2 gap-2">
              <Button 
                className="h-9 px-1 text-[10px] font-bold uppercase italic" 
                variant="outline"
                disabled={isSoldOut}
              >
                <ShoppingCart className="mr-1 h-3 w-3" />
                Add to Cart
              </Button>
              <Button 
                className="h-9 px-1 text-[10px] font-bold uppercase italic" 
                variant="default"
                disabled={isSoldOut}
              >
                <Zap className="mr-1 h-3 w-3 fill-current" />
                Buy Now
              </Button>
            </div>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
