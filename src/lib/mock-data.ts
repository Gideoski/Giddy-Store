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
    paymentReference: 'mock-ref-1'
  },
  { 
    id: 'mock-order-2', 
    userId: 'user1-uid',
    orderDate: new Date(Date.now() - 86400000 * 1), // 1 day ago
    totalAmount: 18000.00,
    status: 'Shipped' as OrderStatus,
    deliveryAddress: '123 Mockingbird Lane, Lagos, Nigeria',
    paymentReference: 'mock-ref-2'
  },
  { 
    id: 'mock-order-3', 
    userId: 'admin-uid', // Admin's order
    orderDate: new Date(Date.now() - 3600000 * 5), // 5 hours ago
    totalAmount: 53250.00,
    status: 'Processing' as OrderStatus,
    deliveryAddress: '456 Admin Avenue, Abuja, Nigeria',
    paymentReference: 'mock-ref-3'
  },
];
