import type { Product } from './types';

export const products: Product[] = [
  {
    id: 'prod_001',
    name: 'Hardcover Notebooks (3-Pack)',
    price: 23985.0,
    description: 'A set of three durable hardcover notebooks for all your classes. Lined pages, 150 sheets each.',
    imageId: 'notebooks',
    category: 'Stationery',
  },
  {
    id: 'prod_002',
    name: 'Premium Ballpoint Pens (12-Pack)',
    price: 12750.0,
    description: 'Smooth writing ballpoint pens with black ink. Comfortable grip for long writing sessions.',
    imageId: 'pens',
    category: 'Stationery',
  },
  {
    id: 'prod_003',
    name: 'Geometric Mathematical Set',
    price: 18000.0,
    description: 'A complete 10-piece mathematical set with a compass, protractor, rulers, and more in a protective case.',
    imageId: 'math_set',
    category: 'Accessories',
  },
  {
    id: 'prod_004',
    name: 'Classic School Backpack',
    price: 53250.0,
    description: 'A durable and spacious backpack with multiple compartments and padded shoulder straps. Fits laptops up to 15 inches.',
    imageId: 'school_bag',
    category: 'School Bags',
  },
  {
    id: 'prod_005',
    name: 'Subject Exercise Books (5-Pack)',
    price: 15000.0,
    description: 'A pack of five colorful exercise books, perfect for organizing notes by subject. 80 pages each.',
    imageId: 'books',
    category: 'Notebooks',
  },
  {
    id: 'prod_006',
    name: 'Essential Stationery Kit',
    price: 10875.0,
    description: 'A handy kit including a 30cm ruler, two erasers, and a dual-hole pencil sharpener.',
    imageId: 'accessories',
    category: 'Accessories',
  },
];
