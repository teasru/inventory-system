export interface Product {
  id?: number;
  name: string;
  sku: string;
  category: string;
  description?: string;
  price: number;
  stockQuantity: number;
  lowStockThreshold: number;
  lowStock?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type OrderStatus = 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface OrderItem {
  id?: number;
  productId: number;
  productName?: string;
  quantity: number;
  unitPrice?: number;
  subtotal?: number;
}

export interface Order {
  id?: number;
  orderNumber?: string;
  customerName: string;
  customerEmail?: string;
  status?: OrderStatus;
  items: OrderItem[];
  totalAmount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface StockAlert {
  productId: number;
  productName: string;
  sku: string;
  currentStock: number;
  threshold: number;
  alertType: 'LOW_STOCK' | 'OUT_OF_STOCK';
}

export interface AnalyticsSummary {
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  lowStockCount: number;
  pendingOrders: number;
  ordersByStatus: { [key: string]: number };
  topProducts: { productName: string; totalSold: number }[];
}
