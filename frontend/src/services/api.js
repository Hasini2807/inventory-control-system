import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  getProfile: () => API.get('/auth/profile'),
  changePassword: (data) => API.put('/auth/change-password', data),
};

export const productAPI = {
  getAll: () => API.get('/products'),
  getById: (id) => API.get(`/products/${id}`),
  create: (data) => API.post('/products', data),
  update: (id, data) => API.put(`/products/${id}`, data),
  delete: (id) => API.delete(`/products/${id}`),
  getLowStock: () => API.get('/products/low-stock'),
  getStockValue: (id) => API.get(`/products/stock-value/${id}`),
};

export const categoryAPI = {
  getAll: () => API.get('/categories'),
  getById: (id) => API.get(`/categories/${id}`),
  create: (data) => API.post('/categories', data),
  update: (id, data) => API.put(`/categories/${id}`, data),
  delete: (id) => API.delete(`/categories/${id}`),
};

export const supplierAPI = {
  getAll: () => API.get('/suppliers'),
  getById: (id) => API.get(`/suppliers/${id}`),
  create: (data) => API.post('/suppliers', data),
  update: (id, data) => API.put(`/suppliers/${id}`, data),
  delete: (id) => API.delete(`/suppliers/${id}`),
};

export const orderAPI = {
  getAll: () => API.get('/orders'),
  getById: (id) => API.get(`/orders/${id}`),
  create: (data) => API.post('/orders', data),
  createWithProc: (data) => API.post('/orders/procedure', data),
  updateStatus: (id, data) => API.put(`/orders/${id}/status`, data),
  delete: (id) => API.delete(`/orders/${id}`),
  getByStatus: (status) => API.get(`/orders/status/${status}`),
};

export const stockAPI = {
  getAll: () => API.get('/stock'),
  getById: (id) => API.get(`/stock/${id}`),
  create: (data) => API.post('/stock', data),
  update: (id, data) => API.put(`/stock/${id}`, data),
  delete: (id) => API.delete(`/stock/${id}`),
  getSummary: () => API.get('/stock/summary'),
  updateWithProc: (data) => API.post('/stock/update-procedure', data),
};

export const chatbotAPI = {
  query: (data) => API.post('/chatbot/query', data),
  getTemplates: () => API.get('/chatbot/templates'),
  createTemplate: (data) => API.post('/chatbot/templates', data),
  updateTemplate: (id, data) => API.put(`/chatbot/templates/${id}`, data),
  deleteTemplate: (id) => API.delete(`/chatbot/templates/${id}`),
};

export default API;
