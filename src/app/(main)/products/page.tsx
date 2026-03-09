import { ProductCard } from '@/components/products/ProductCard';
import { products } from '@/lib/products';

export default function ProductsPage() {
  return (
    <div className="container mx-auto">
      <h1 className="mb-8 text-3xl font-bold tracking-tight text-foreground sm:text-4xl uppercase font-black italic">
        Catalog
      </h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {products.map(product => (
          <ProductCard key={product.id} product={product} showAddToCart={true} />
        ))}
      </div>
    </div>
  );
}
