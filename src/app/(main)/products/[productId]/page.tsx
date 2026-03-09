'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useMemo } from 'react';
import Image from 'next/image';
import { products } from '@/lib/products';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCart } from '@/components/providers/CartProvider';
import { ShoppingCart, ArrowLeft, Check, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState<string>('');

  const productId = params.productId as string;
  const product = useMemo(() => products.find(p => p.id === productId), [productId]);
  
  const placeholder = useMemo(() => 
    product ? PlaceHolderImages.find(p => p.id === product.imageId) : null
  , [product]);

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

  const handleAddToCart = () => {
    if (!selectedSize) return;
    addToCart(product, 1, selectedSize);
  };

  const handleBuyItNow = () => {
    if (!selectedSize) return;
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
        <div className="relative aspect-square overflow-hidden rounded-xl border bg-muted">
          {placeholder && (
            <Image
              src={placeholder.imageUrl}
              alt={product.name}
              fill
              className="object-cover"
              priority
              data-ai-hint={placeholder.imageHint}
            />
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-4xl font-black italic tracking-tighter text-foreground uppercase">
              {product.name}
            </h1>
            <p className="mt-4 text-3xl font-bold italic text-foreground">
              ₦{product.price.toLocaleString()}
            </p>
          </div>

          <div className="prose prose-sm text-muted-foreground">
            <p>{product.description}</p>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">
              Select Size
            </h3>
            <div className="flex flex-wrap gap-3">
              {SIZES.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-md border-2 font-bold transition-all",
                    selectedSize === size
                      ? "border-primary bg-primary text-primary-foreground scale-110 shadow-lg"
                      : "border-border hover:border-muted-foreground"
                  )}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Button 
              size="lg" 
              variant="outline"
              className="w-full h-14 text-lg font-bold uppercase italic border-2"
              disabled={!selectedSize}
              onClick={handleAddToCart}
            >
              {selectedSize ? (
                <><ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart</>
              ) : (
                'Select Size to Add'
              )}
            </Button>
            
            <Button 
              size="lg" 
              className="w-full h-14 text-lg font-bold uppercase italic bg-foreground text-background hover:bg-foreground/90"
              disabled={!selectedSize}
              onClick={handleBuyItNow}
            >
              {selectedSize ? (
                <><Zap className="mr-2 h-5 w-5 fill-current" /> Buy It Now</>
              ) : (
                'Please Select a Size'
              )}
            </Button>
          </div>
          
          <div className="flex items-center gap-4 text-xs font-medium text-muted-foreground uppercase tracking-wider">
            <div className="flex items-center gap-1"><Check className="h-3 w-3 text-green-500" /> Premium Quality</div>
            <div className="flex items-center gap-1"><Check className="h-3 w-3 text-green-500" /> Authentic BWS</div>
            <div className="flex items-center gap-1"><Check className="h-3 w-3 text-green-500" /> Fast Delivery</div>
          </div>
        </div>
      </div>
    </div>
  );
}
