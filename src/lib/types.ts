export type Product = {
  id: string;
  name: string;
  price: number;
  prices?: number[]; // Array of prices corresponding to imageIds
  description: string;
  imageId?: string;
  imageIds?: string[];
  category: string;
  status?: 'In Stock' | 'Sold Out';
  stockQuantity?: number;
  isDeleted?: boolean; // Logical deletion
};

export type CartItem = {
  product: Product;
  quantity: number;
  size?: string;
  overridePrice?: number; // Stores the price at the time of adding (for dynamic variants)
};


// For storing simplified cart data in Paystack metadata
export type MetadataCartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  size?: string;
}
