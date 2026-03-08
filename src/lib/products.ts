import type { Product } from './types';

export const products: Product[] = [
  {
    id: 'prod_001',
    name: 'Essential BWS Hoodie',
    price: 45000.0,
    description: 'Ultra-heavyweight 450GSM cotton hoodie with a dropped shoulder fit and minimal embroidered branding.',
    imageId: 'hoodie',
    category: 'Outerwear',
  },
  {
    id: 'prod_002',
    name: 'Graphic Boxy Tee',
    price: 22000.0,
    description: 'Premium combed cotton t-shirt with a high-neck rib and high-density screen print on the back.',
    imageId: 'tshirt',
    category: 'Tops',
  },
  {
    id: 'prod_003',
    name: 'Tactical Cargo Pants',
    price: 38500.0,
    description: 'Reinforced nylon cargos with adjustable drawstrings at the waist and ankles. 8 functional pockets.',
    imageId: 'pants',
    category: 'Bottoms',
  },
  {
    id: 'prod_004',
    name: 'Signature BWS Trucker',
    price: 15000.0,
    description: 'Structured mesh-back cap with 3D puff embroidery. One size fits all with adjustable snapback.',
    imageId: 'cap',
    category: 'Accessories',
  },
  {
    id: 'prod_005',
    name: 'Vintage Denim Jacket',
    price: 65000.0,
    description: 'Raw selvedge denim jacket with a relaxed fit. Aged metal buttons and hidden internal pockets.',
    imageId: 'jacket',
    category: 'Outerwear',
  },
  {
    id: 'prod_006',
    name: 'BWS Canvas Tote',
    price: 12500.0,
    description: 'Heavy-duty canvas bag for daily essentials. Features a bold BORNWITHSWAGGG logo print.',
    imageId: 'bag',
    category: 'Accessories',
  },
];
