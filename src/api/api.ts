import client from './client';

const int = (n?: number) => n !== undefined ? String(Math.floor(n)) : undefined;

// Auth
export const staffLogin = (email: string, password: string) =>
  client.post('/auth/staff/login', { email, password });
export const adminLogin = (loginId: string, password: string) =>
  client.post('/auth/admin/login', { loginId, password });
export const logout = () => client.post('/auth/logout');
export const revokeAndLogin = (loginId: string, password: string) =>
  client.post('/auth/revoke-all-and-login', { loginId, password });
export const revokeAndLoginStaff = (email: string, password: string) =>
  client.post('/auth/revoke-all-and-login', { loginId: email, password });

// Filters
export const getCategories = () => client.get('/category/public/all', { params: { limit: 50 } });
export const getBrands = () => client.get('/brands/public/all', { params: { limit: 50 } });
export const getMasterBrands = () => client.get('/master-brands/public/all', { params: { limit: 50 } });
export const getModels = () => client.get('/model/public/all', { params: { limit: 50 } });
export const getStores = () => client.get('/store', { params: { limit: 50 } });

// Purchase Requisitions
export const getRequisitions = (params: {
  storeId: string; categoryId?: string; brandId?: string;
  masterBrandId?: string; modelId?: string; status?: string; stockStatus?: string;
  limit?: number; offset?: number;
}) =>
  client.get('/purchase-requisition/list', {
    params: {
      storeId: params.storeId,
      categoryId: params.categoryId,
      brandId: params.brandId,
      masterBrandId: params.masterBrandId,
      modelId: params.modelId,
      status: params.status,
      stockStatus: params.stockStatus,
      limit: int(params.limit) ?? '20',
      offset: int(params.offset) ?? '0',
    },
  });

export const getRequisitionById = (id: string) =>
  client.get(`/purchase-requisition/${id}`);

export const markPurchased = (id: string, data: {
  purchasedQuantity: number;
  pricePerUnit: number;
  notes?: string;
}) =>
  client.post(`/purchase-requisition/${id}/mark-purchased`, data);

export const removeRequisition = (id: string, data: { reason: string }) =>
  client.post(`/purchase-requisition/${id}/remove`, data);

export const getPurchasedReport = (params: {
  storeId: string; startDate?: string; endDate?: string;
  limit?: number; offset?: number;
}) =>
  client.get('/purchase-requisition/report/purchased', {
    params: {
      storeId: params.storeId,
      startDate: params.startDate,
      endDate: params.endDate,
      limit: int(params.limit) ?? '20',
      offset: int(params.offset) ?? '0',
    },
  });

// Product Requests
export const createProductRequest = (data: {
  categoryId: string; note?: string;
  products: { name: string; quantity: number; notes?: string }[];
}) =>
  client.post('/product-request', data);

export const getStaffProductRequests = (params: {
  categoryId?: string; status?: string; limit?: number; offset?: number;
}) =>
  client.get('/product-request/staff/list', {
    params: {
      categoryId: params.categoryId,
      status: params.status,
      limit: int(params.limit) ?? '20',
      offset: int(params.offset) ?? '0',
    },
  });

export const getAdminProductRequests = (params: {
  categoryId?: string; status?: string; limit?: number; offset?: number;
}) =>
  client.get('/product-request/admin/list', {
    params: {
      categoryId: params.categoryId,
      status: params.status,
      limit: int(params.limit) ?? '20',
      offset: int(params.offset) ?? '0',
    },
  });

export const getCategoryWiseRequests = (status?: string) =>
  client.get('/product-request/admin/category-wise', { params: { status } });

export const updateProductRequestStatus = (id: string, status: string) =>
  client.post(`/product-request/${id}/status`, { status });

export const getProductRequestById = (id: string) =>
  client.get(`/product-request/${id}`);

export const deleteProductRequest = (id: string) =>
  client.delete(`/product-request/${id}`);
