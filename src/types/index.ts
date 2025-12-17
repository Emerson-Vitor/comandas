export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  status: 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  observation?: string;
  timestamp: any;
}

export interface Comanda {
  id: string;
  tableNumber: string;
  status: 'open' | 'closed';
  items: OrderItem[];
  total: number;
  createdAt: any;
  paymentMethod?: 'pix' | 'cash' | 'card' | 'no_payment';
  closedAt?: any;
  discount?: number;
  discountCode?: string;
  noPaymentReason?: string;
  noPaymentCode?: string;
}

export type Role = 'admin' | 'kitchen' | 'waiter' | 'client';

export interface UserRole {
  id: string;
  email: string;
  role: Role;
  createdAt?: any;
  updatedAt?: any;
}

export interface TableAlert {
  id: string;
  tableNumber: string;
  reason: 'closed_access' | 'client_call';
  status: 'pending' | 'resolved';
  source?: 'client' | 'system';
  createdAt?: any;
}

export interface Category {
  id: string;
  name: string;
  createdAt?: any;
}

