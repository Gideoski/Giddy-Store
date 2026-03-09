// Mock data to replace Firestore data

type OrderStatus = 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

// Resetting to empty arrays for a fresh store start
export const mockOrders: any[] = [];

export const mockCustomers: any[] = [];
