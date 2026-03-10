import type { Product } from './types';

export const products: Product[] = [
  { 
    id: 'prod_sweatpants_group', 
    name: 'BWS    DOUBLE    WAIST    SWEATPANTS', 
    price: 29499, 
    description: '', 
    imageIds: ['sweatpants-1', 'sweatpants-2', 'sweatpants-3'], 
    category: 'Bottoms', 
    status: 'In Stock' 
  },
  { 
    id: 'prod_longsleeve_group', 
    name: 'BWS    LONGSLEEVE', 
    price: 27499, 
    description: '', 
    imageIds: ['longsleeve-1', 'longsleeve-2'], 
    category: 'Tops', 
    status: 'In Stock' 
  },
  { 
    id: 'prod_lv1_polo', 
    name: 'BWS    LV1    POLO', 
    price: 32499, 
    description: '', 
    imageIds: ['polo-1'], 
    category: 'Tops', 
    status: 'In Stock' 
  },
  { 
    id: 'prod_bws_polo', 
    name: 'BWS    POLO', 
    price: 27499, 
    description: '', 
    imageIds: ['polo-2', 'polo-3'], 
    category: 'Tops', 
    status: 'In Stock' 
  },
  { 
    id: 'prod_jersey_group', 
    name: 'BWS    SAVE    AMERICA    JERSEY', 
    price: 42000, 
    description: '', 
    imageIds: ['jersey-1', 'jersey-2'], 
    category: 'Outerwear', 
    status: 'In Stock' 
  },
  { 
    id: 'prod_shorts_group', 
    name: 'BWS    SHORTS', 
    price: 26499, 
    prices: [26499, 25499, 25499, 25499],
    description: '', 
    imageIds: ['shorts-1', 'shorts-2', 'shorts-3', 'shorts-4'], 
    category: 'Bottoms', 
    status: 'In Stock' 
  },
  { 
    id: 'prod_starface_group', 
    name: 'BWS    STARFACE    TEE', 
    price: 22499, 
    description: '', 
    imageIds: ['starface-tee', 'starface-alt'], 
    category: 'Tops', 
    status: 'In Stock' 
  },
  { 
    id: 'prod_tees_group', 
    name: 'BWS    TEES', 
    price: 20499, 
    prices: [20499, 20499, 19499, 19499],
    description: '', 
    imageIds: ['tees-1', 'tees-2', 'tees-3', 'tees-4'], 
    category: 'Tops', 
    status: 'In Stock' 
  },
];
