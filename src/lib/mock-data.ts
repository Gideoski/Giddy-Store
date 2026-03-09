// Mock data to replace Firestore data

type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export const mockOrders = [
  { 
    id: 'mock-order-1', 
    userId: 'user1-uid',
    orderDate: new Date(Date.now() - 86400000 * 2), // 2 days ago
    totalAmount: 49485.00,
    status: 'Delivered' as OrderStatus,
    deliveryAddress: '123 Mockingbird Lane, Lagos, Nigeria',
    paymentReference: 'mock-ref-1',
    customerName: 'John Doe'
  },
  { 
    id: 'mock-order-2', 
    userId: 'user1-uid',
    orderDate: new Date(Date.now() - 86400000 * 1), // 1 day ago
    totalAmount: 18000.00,
    status: 'Shipped' as OrderStatus,
    deliveryAddress: '123 Mockingbird Lane, Lagos, Nigeria',
    paymentReference: 'mock-ref-2',
    customerName: 'John Doe'
  },
  { 
    id: 'mock-order-3', 
    userId: 'admin-uid', // Admin's order
    orderDate: new Date(Date.now() - 3600000 * 5), // 5 hours ago
    totalAmount: 53250.00,
    status: 'Processing' as OrderStatus,
    deliveryAddress: '456 Admin Avenue, Abuja, Nigeria',
    paymentReference: 'mock-ref-3',
    customerName: 'Admin User'
  },
];

export const mockCustomers = [
  { name: 'John Doe', email: 'john@example.com', phone: '+234 801 234 5678', orders: 12, spent: 450000 },
  { name: 'Sarah Wilson', email: 'sarah.w@gmail.com', phone: '+234 802 345 6789', orders: 5, spent: 120500 },
  { name: 'Michael Chen', email: 'mchen@tech.co', phone: '+234 803 456 7890', orders: 8, spent: 285000 },
  { name: 'Amaka Obi', email: 'amaka@design.ng', phone: '+234 804 567 8901', orders: 24, spent: 1240000 },
];
