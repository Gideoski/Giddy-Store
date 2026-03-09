
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { products } from '@/lib/products';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/providers/CartProvider';
import { ShoppingCart, ArrowLeft, Check, Zap, Ban, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import useEmblaCarousel from 'embla-carousel-react';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');

  const productId = params.productId as string;
  const product = useMemo(() => products.find(p => p.id === productId), [productId]);
  
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const allImageIds = useMemo(() => {
    if (!product) return [];
    if (product.imageIds && product.imageIds.length > 0) return product.imageIds;
    if (product.imageId) return [product.imageId];
    return [];
  }, [product]);

  const productImages = useMemo(() => {
    return allImageIds.map(id => PlaceHolderImages.find(p => p.id === id)).filter(Boolean);
  }, [allImageIds]);

  if (!product) {
    return (
      <div className="container mx-auto py-20 text-center">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <Button onClick={() => router.push('/products')} className="mt-4">
          Back to Shop
        </Button>
      </div>
    );
  }

  const isSoldOut = product.status === 'Sold Out';

  const handleAddToCart = () => {
    if (!selectedSize || isSoldOut) return;
    addToCart(product, 1, selectedSize);
  };

  const handleBuyItNow = () => {
    if (!selectedSize || isSoldOut) return;
    addToCart(product, 1, selectedSize);
    router.push('/checkout');
  };

  return (
    <div className="container mx-auto max-w-6xl">
      <Button 
        variant="ghost" 
        onClick={() => router.back()} 
        className="mb-6 flex items-center gap-2"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-xl border bg-accent/50 group">
          {productImages.length > 1 ? (
            <div className="h-full w-full overflow-hidden" ref={emblaRef}>
              <div className="flex h-full">
                {productImages.map((img, idx) => (
                  <div className="relative h-full w-full flex-[0_0_100%]" key={idx}>
                    <Image
                      src={img!.imageUrl}
                      alt={product.name}
                      fill
                      className={cn("object-cover", isSoldOut && "grayscale-[0.3]")}
                      priority={idx === 0}
                      data-ai-hint={img!.imageHint}
                    />
                  </div>
                ))}
              </div>
              <button
                onClick={scrollPrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={scrollNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
          ) : productImages.length === 1 ? (
            <Image
              src={productImages[0]!.imageUrl}
              alt={product.name}
              fill
              className={cn("object-cover", isSoldOut && "grayscale-[0.3]")}
              priority
              data-ai-hint={productImages[0]!.imageHint}
            />
          ) : null}
          
          {isSoldOut && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-10">
              <Badge variant="destructive" className="text-3xl font-black italic uppercase px-8 py-3 scale-110 shadow-2xl">
                Sold Out
              </Badge>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-black italic tracking-tighter text-foreground uppercase">
              {product.name}
            </h1>
            <div className="flex items-center gap-4">
               <p className="text-3xl font-bold italic text-foreground">
                ₦{product.price.toLocaleString()}
              </p>
              {isSoldOut && (
                <Badge variant="destructive" className="font-bold uppercase">Temporarily Unavailable</Badge>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
                Select Size
              </h3>
              {selectedSize && (
                <span className="text-xs font-black italic text-foreground uppercase">Selected: {selectedSize}</span>
              )}
            </div>
            <div className="flex flex-wrap gap-3">
              {SIZES.map((size) => (
                <button
                  key={size}
                  disabled={isSoldOut}
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-md border-2 font-bold transition-all",
                    selectedSize === size
                      ? "border-primary bg-primary text-primary-foreground scale-110 shadow-lg"
                      : "border-border hover:border-muted-foreground",
                    isSoldOut && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-4">
            <Button 
              size="lg" 
              variant="outline"
              className="w-full h-14 text-lg font-bold uppercase italic border-2 border-foreground"
              disabled={!selectedSize || isSoldOut}
              onClick={handleAddToCart}
            >
              {isSoldOut ? (
                <><Ban className="mr-2 h-5 w-5" /> Out of Stock</>
              ) : selectedSize ? (
                <><ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart</>
              ) : (
                'Select Size to Add'
              )}
            </Button>
            
            <Button 
              size="lg" 
              className="w-full h-14 text-lg font-bold uppercase italic bg-foreground text-background hover:bg-foreground/90"
              disabled={!selectedSize || isSoldOut}
              onClick={handleBuyItNow}
            >
              {isSoldOut ? (
                'Unavailable'
              ) : selectedSize ? (
                <><Zap className="mr-2 h-5 w-5 fill-current" /> Buy It Now</>
              ) : (
                'Please Select a Size'
              )}
            </Button>
          </div>
          
          <div className="flex items-center gap-4 text-[10px] font-black italic text-muted-foreground uppercase tracking-widest">
            <div className="flex items-center gap-1"><Check className="h-3 w-3 text-green-500" /> Premium Quality</div>
            <div className="flex items-center gap-1"><Check className="h-3 w-3 text-green-500" /> Authentic BWS</div>
            <div className="flex items-center gap-1"><Check className="h-3 w-3 text-green-500" /> Fast Delivery</div>
          </div>
        </div>
      </div>
    </div>
  );
}
