'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useState, useMemo } from 'react';
import Image from 'next/image';
import { products } from '@/lib/products';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/providers/CartProvider';
import { ShoppingCart, ArrowLeft, Check, Zap, Ban } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export default function ProductDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');

  const productId = params.productId as string;
  const versionParam = searchParams.get('v');
  const versionIndex = versionParam !== null ? parseInt(versionParam, 10) : 0;

  const product = useMemo(() => products.find(p => p.id === productId), [productId]);

  const selectedImage = useMemo(() => {
    if (!product) return null;
    const imageIds = product.imageIds || (product.imageId ? [product.imageId] : []);
    const id = imageIds[versionIndex] || imageIds[0];
    return PlaceHolderImages.find(p => p.id === id);
  }, [product, versionIndex]);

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

  // Determine displayed price based on selected version
  const currentPrice = product.prices ? (product.prices[versionIndex] || product.price) : product.price;

  const isSoldOut = product.status === 'Sold Out';

  const handleAddToCart = () => {
    if (!selectedSize || isSoldOut) return;
    // Pass the specific price to addToCart to handle variants
    addToCart(product, 1, selectedSize, currentPrice);
  };

  const handleBuyItNow = () => {
    if (!selectedSize || isSoldOut) return;
    addToCart(product, 1, selectedSize, currentPrice);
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
        <div className="relative aspect-square overflow-hidden rounded-xl border bg-accent/50">
          {selectedImage ? (
            <Image
              src={selectedImage.imageUrl}
              alt={product.name}
              fill
              className={cn("object-cover", isSoldOut && "grayscale-[0.3]")}
              priority
              data-ai-hint={selectedImage.imageHint}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No Image Available
            </div>
          )}
          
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
            <h1 className="text-4xl font-black italic tracking-tight text-foreground uppercase whitespace-pre-wrap">
              {product.name}
            </h1>
            <div className="flex items-center gap-4">
               <p className="text-3xl font-bold italic text-foreground">
                ₦{currentPrice.toLocaleString()}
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
