export type Product = {
  id: string;
  name: string;
  price: number;
  description: string;
  imageId?: string;
  imageIds?: string[];
  category: string;
  status?: 'In Stock' | 'Sold Out';
  stockQuantity?: number;
};

export type CartItem = {
  product: Product;
  quantity: number;
  size?: string;
};


// For storing simplified cart data in Paystack metadata
export type MetadataCartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
}
