import { ProductCard } from '@/components/products/ProductCard';
import { products } from '@/lib/products';

export default function HomePage() {
  const featuredProducts = products.slice(0, 6); // Show first 6 as featured

  return (
    <div className="container mx-auto">
      <h1 className="mb-8 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Featured Products
      </h1>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featuredProducts.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
