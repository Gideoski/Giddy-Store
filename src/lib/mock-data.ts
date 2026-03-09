// Mock data to replace Firestore data for testing and dashboard visualization

export const mockCustomers = [
  { 
    name: 'Chidi Okoro', 
    email: 'chidi@example.com', 
    phone: '+234 801 234 5678', 
    orders: 3, 
    spent: 155000 
  },
  { 
    name: 'Amina Yusuf', 
    email: 'amina@example.com', 
    phone: '+234 802 345 6789', 
    orders: 1, 
    spent: 45000 
  },
  { 
    name: 'Olumide Bakare', 
    email: 'olu@example.com', 
    phone: '+234 803 456 7890', 
    orders: 2, 
    spent: 87000 
  },
  { 
    name: 'Ene John', 
    email: 'ene@example.com', 
    phone: '+234 804 567 8901', 
    orders: 5, 
    spent: 210000 
  },
];

export const mockOrders = [
  {
    id: 'BWS-123456',
    userId: 'user1-uid',
    customerName: 'Chidi Okoro',
    orderDate: new Date(Date.now() - 3600000 * 2), // 2 hours ago
    totalAmount: 45000,
    status: 'Processing',
    deliveryAddress: '12 Admiralty Way, Lekki Phase 1, Lagos',
  },
  {
    id: 'BWS-789012',
    userId: 'user2-uid',
    customerName: 'Amina Yusuf',
    orderDate: new Date(Date.now() - 3600000 * 24), // 1 day ago
    totalAmount: 28000,
    status: 'Shipped',
    deliveryAddress: '45 Garki Road, Area 11, Abuja',
  },
  {
    id: 'BWS-345678',
    userId: 'user3-uid',
    customerName: 'Olumide Bakare',
    orderDate: new Date(Date.now() - 3600000 * 48), // 2 days ago
    totalAmount: 32000,
    status: 'Delivered',
    deliveryAddress: '7 Trans Amadi Layout, Port Harcourt',
  },
  {
    id: 'BWS-901234',
    userId: 'user4-uid',
    customerName: 'Ene John',
    orderDate: new Date(Date.now() - 3600000 * 72), // 3 days ago
    totalAmount: 110000,
    status: 'Processing',
    deliveryAddress: '101 Ring Road, Ibadan, Oyo State',
  }
];
