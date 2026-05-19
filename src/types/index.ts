export interface AuthUser {
  id?: string;
  email?: string;
  roles: string;
  storeId?: string;
  storeName?: string;
}

export type RequisitionStatus = 'PENDING' | 'PURCHASED' | 'PARTIALLY_PURCHASED' | 'REMOVED';
export type StockStatus = 'LOW_STOCK' | 'OUT_OF_STOCK';
export type ProductRequestStatus = 'PENDING' | 'DOWNLOADED' | 'PURCHASED' | 'REMOVED';

export interface Requisition {
  id: string;
  storeId: string;
  productId: string;
  product?: { id: string; name: string; sku?: string; };
  category?: { id: string; name: string; };
  brand?: { id: string; name: string; };
  masterBrand?: { id: string; name: string; };
  model?: { id: string; name: string; };
  stockStatus: StockStatus;
  currentStock: number;
  requiredQuantity: number;
  purchasedQuantity?: number;
  pricePerUnit?: number;
  notes?: string;
  status: RequisitionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProductRequestItem {
  name: string;
  quantity: number;
  notes?: string;
}

export interface ProductRequest {
  id: string;
  staffId?: string;
  staff?: { id: string; email: string; };
  categoryId: string;
  category?: { id: string; name: string; };
  products: ProductRequestItem[];
  note?: string;
  status: ProductRequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface FilterOption {
  id: string;
  name: string;
}
