'use client';

import { useMemo } from 'react';
import { ProductCard } from '@/components/products/ProductCard';
import { products as initialProducts } from '@/lib/products';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Loader2, Package } from 'lucide-react';

export default function ProductsPage() {
  const db = useFirestore();

  const productsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'products');
  }, [db]);

  const { data: liveProducts, isLoading } = useCollection(productsQuery);

  const products = useMemo(() => {
    const merged = [...initialProducts];
    
    liveProducts?.forEach(live => {
      const index = merged.findIndex(p => p.id === live.id);
      if (index !== -1) {
        merged[index] = { ...merged[index], ...live };
      } else {
        merged.push(live as any);
      }
    });

    // Filter out logically deleted products
    return merged.filter(p => !p.isDeleted);
  }, [liveProducts]);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-xs font-black uppercase italic tracking-widest animate-pulse">Loading Collection...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <h1 className="mb-8 text-3xl font-black italic tracking-tighter text-foreground uppercase border-l-4 border-primary pl-4">
        Catalog
      </h1>
      
      {products.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map(product => (
            <ProductCard key={product.id} product={product} showAddToCart={true} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Package className="h-16 w-16 text-muted-foreground opacity-20 mb-4" />
          <p className="text-lg font-black italic uppercase tracking-tighter">No products found</p>
        </div>
      )}
    </div>
  );
}
