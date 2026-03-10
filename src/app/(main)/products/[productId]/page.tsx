'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useState, useMemo } from 'react';
import Image from 'next/image';
import { products } from '@/lib/products';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/providers/CartProvider';
import { ShoppingCart, ArrowLeft, Check, Zap, Ban, Ruler } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

export default function ProductDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addToCart } = useCart();
  const db = useFirestore();
  const [selectedSize, setSelectedSize] = useState<string>('');

  const productId = params.productId as string;
  const versionParam = searchParams.get('v');
  const versionIndex = versionParam !== null ? parseInt(versionParam, 10) : 0;

  const product = useMemo(() => products.find(p => p.id === productId), [productId]);

  // Listen for live status and data updates for this specific product
  const productRef = useMemoFirebase(() => {
    if (!db || !productId) return null;
    return doc(db, 'products', productId);
  }, [db, productId]);

  const { data: liveData } = useDoc(productRef);

  if (!product) {
    return (
      <div className="container mx-auto py-20 text-center">
        <h2 className="text-2xl font-black italic uppercase tracking-tighter">Item not found</h2>
        <Button onClick={() => router.push('/products')} className="mt-4 font-bold uppercase italic">
          Back to Shop
        </Button>
      </div>
    );
  }

  // Merge live status with static data
  const isSoldOut = (liveData?.status || product.status) === 'Sold Out';
  const livePrice = liveData?.price || product.price;

  const selectedImage = useMemo(() => {
    const imageIds = product.imageIds || (product.imageId ? [product.imageId] : []);
    const id = imageIds[versionIndex] || imageIds[0];
    return PlaceHolderImages.find(p => p.id === id);
  }, [product, versionIndex]);

  const currentPrice = product.prices ? (product.prices[versionIndex] || livePrice) : livePrice;

  const handleAddToCart = () => {
    if (!selectedSize || isSoldOut) return;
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
        className="mb-6 flex items-center gap-2 font-bold uppercase italic text-xs tracking-widest"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-xl border-none bg-accent/50 shadow-2xl">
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
            <div className="flex h-full items-center justify-center text-muted-foreground italic font-medium">
              Image Loading...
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
            <h1 className="text-4xl font-black italic tracking-tight text-foreground uppercase whitespace-pre-wrap leading-none">
              {product.name}
            </h1>
            <div className="flex items-center gap-4">
               <p className="text-3xl font-black italic text-foreground tracking-tighter">
                ₦{currentPrice.toLocaleString()}
              </p>
              {isSoldOut && (
                <Badge variant="destructive" className="font-black uppercase italic text-[10px]">Temporarily Unavailable</Badge>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground italic">
                Select Size
              </h3>
              <div className="flex items-center gap-4">
                {(product.id === 'prod_lv1_polo' || product.id === 'prod_bws_polo' || product.id === 'prod_longsleeve_group' || product.id === 'prod_shorts_group') && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="link" size="sm" className="h-auto p-0 text-xs font-black uppercase underline tracking-widest decoration-foreground italic">
                        <Ruler className="mr-1 h-3 w-3" /> Size Guide
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle className="font-black italic uppercase tracking-tighter text-2xl">SIZE CHART</DialogTitle>
                      </DialogHeader>
                      <div className="mt-4 overflow-hidden rounded-lg border">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-muted text-[10px] font-black uppercase tracking-widest">
                            <tr>
                              <th className="p-4">SIZE</th>
                              <th className="p-4">SPEC 1</th>
                              <th className="p-4">SPEC 2</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y font-bold italic uppercase">
                            <tr><td className="p-4">XS-XXXL</td><td className="p-4">Refer to</td><td className="p-4">Chart</td></tr>
                          </tbody>
                        </table>
                        <p className="p-4 text-xs font-medium italic text-muted-foreground">Detailed chart measurements available for this model.</p>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}

                {selectedSize && (
                  <span className="text-xs font-black italic text-foreground uppercase">Selected: {selectedSize}</span>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {SIZES.map((size) => (
                <button
                  key={size}
                  disabled={isSoldOut}
                  onClick={() => setSelectedSize(size)}
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-md border-2 font-black italic transition-all",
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
              className="w-full h-14 text-lg font-black uppercase italic border-2 border-foreground"
              disabled={!selectedSize || isSoldOut}
              onClick={handleAddToCart}
            >
              {isSoldOut ? (
                <><Ban className="mr-2 h-5 w-5" /> Out of Stock</>
              ) : selectedSize ? (
                <><ShoppingCart className="mr-2 h-5 w-5" /> Add to Cart</>
              ) : (
                'Select Size'
              )}
            </Button>
            
            <Button 
              size="lg" 
              className="w-full h-14 text-lg font-black uppercase italic bg-foreground text-background hover:bg-foreground/90"
              disabled={!selectedSize || isSoldOut}
              onClick={handleBuyItNow}
            >
              {isSoldOut ? (
                'Unavailable'
              ) : selectedSize ? (
                <><Zap className="mr-2 h-5 w-5 fill-current" /> Buy It Now</>
              ) : (
                'Please Select Size'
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
