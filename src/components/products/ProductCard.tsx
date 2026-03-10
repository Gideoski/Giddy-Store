'use client';

import React, { useCallback, useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Product } from '@/lib/types';
import { ShoppingCart, Zap, ChevronLeft, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import useEmblaCarousel from 'embla-carousel-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

const MULTI_VARIANT_PRODUCT_IDS = ['prod_sweatpants_group', 'prod_shorts_group', 'prod_tees_group'];

interface ProductCardProps {
  product: Product;
  showAddToCart?: boolean;
}

export function ProductCard({ product, showAddToCart = false }: ProductCardProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const db = useFirestore();

  const productRef = useMemoFirebase(() => {
    if (!db || !product.id) return null;
    return doc(db, 'products', product.id);
  }, [db, product.id]);

  const { data: liveData } = useDoc(productRef);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect]);

  const scrollPrev = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const isMultiVariant = MULTI_VARIANT_PRODUCT_IDS.includes(product.id);
  
  // Determine availability based on both global and variant status
  const isGlobalSoldOut = (liveData?.status || product.status) === 'Sold Out';
  
  // Custom grouping for BWS TEES: last two images are the same item
  let checkIndex = selectedIndex;
  if (product.id === 'prod_tees_group' && (selectedIndex === 2 || selectedIndex === 3)) {
    checkIndex = 2;
  }

  const isVariantSoldOut = isMultiVariant && liveData?.variantStatuses?.[checkIndex] === 'Sold Out';
  const isCurrentSoldOut = isGlobalSoldOut || isVariantSoldOut;

  const hasMultipleImages = product.imageIds && product.imageIds.length > 1;
  const firstImageId = product.imageId || (product.imageIds && product.imageIds[0]) || '';

  const renderImage = (imageId: string, idx: number) => {
    const placeholder = PlaceHolderImages.find(p => p.id === imageId);
    if (!placeholder) return null;
    
    // Check grouping for T-shirts
    let imgCheckIndex = idx;
    if (product.id === 'prod_tees_group' && (idx === 2 || idx === 3)) {
      imgCheckIndex = 2;
    }

    const isThisImageSoldOut = isMultiVariant 
      ? (isGlobalSoldOut || liveData?.variantStatuses?.[imgCheckIndex] === 'Sold Out')
      : isGlobalSoldOut;
    
    return (
      <div className="relative aspect-square w-full flex-[0_0_100%]" key={imageId}>
        <Image
          src={placeholder.imageUrl}
          alt={product.name}
          fill
          className={cn(
            "object-cover", 
            isThisImageSoldOut && "grayscale-[0.5]"
          )}
          data-ai-hint={placeholder.imageHint}
        />
      </div>
    );
  };

  const livePrice = liveData?.price || product.price;
  const currentPrice = product.prices ? (product.prices[selectedIndex] || livePrice) : livePrice;

  return (
    <Link href={`/products/${product.id}?v=${selectedIndex}`}>
      <Card className={cn(
        "flex h-full flex-col overflow-hidden transition-all duration-300 hover:shadow-xl bg-accent border-none rounded-none",
        isCurrentSoldOut && "opacity-75"
      )}>
        <CardHeader className="p-0 relative group">
          {hasMultipleImages ? (
            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex">
                {product.imageIds?.map((imgId, idx) => renderImage(imgId, idx))}
              </div>
              <button
                onClick={scrollPrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={scrollNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 h-8 w-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <div className="relative aspect-square w-full">
              {renderImage(firstImageId, 0)}
            </div>
          )}
          
          {isCurrentSoldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10">
              <Badge variant="destructive" className="text-lg font-black italic uppercase scale-125 px-4 py-1">
                Sold Out
              </Badge>
            </div>
          )}
        </CardHeader>
        <CardContent className="flex-grow p-6 bg-accent">
          <CardTitle className="mb-6 text-xl font-black italic tracking-tight text-foreground uppercase leading-none whitespace-pre-wrap">
            {product.name}
          </CardTitle>
          <p className="text-2xl font-black text-foreground italic tracking-tighter">₦{currentPrice.toLocaleString()}</p>
        </CardContent>
        {showAddToCart && (
          <CardFooter className="flex flex-col items-start gap-4 p-6 pt-0 bg-accent">
            <div className="grid w-full grid-cols-2 gap-2">
              <Button 
                className="h-10 text-xs font-bold uppercase italic border-foreground text-foreground hover:bg-foreground hover:text-accent" 
                variant="outline"
                disabled={isCurrentSoldOut}
              >
                <ShoppingCart className="mr-1 h-3 w-3" />
                Add to Cart
              </Button>
              <Button 
                className="h-10 text-xs font-bold uppercase italic bg-foreground text-accent hover:bg-foreground/90" 
                variant="default"
                disabled={isCurrentSoldOut}
              >
                <Zap className="mr-1 h-3 w-3 fill-current" />
                Buy Now
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>
    </Link>
  );
}
