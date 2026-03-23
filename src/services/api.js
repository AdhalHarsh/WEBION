import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const TOKEN_KEY = 'ar_token';
const USER_KEY = 'ar_user';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (_error) {
    return null;
  }
}

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically attach JWT token to every request when available.
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function handleApiError(error) {
  const message = error?.response?.data?.message || error?.message || 'Request failed';
  throw new Error(message);
}

async function get(path) {
  try {
    const { data } = await client.get(path);
    return data;
  } catch (error) {
    handleApiError(error);
  }
}

async function post(path, payload = {}) {
  try {
    const { data } = await client.post(path, payload);
    return data;
  } catch (error) {
    handleApiError(error);
  }
}

async function put(path, payload = {}) {
  try {
    const { data } = await client.put(path, payload);
    return data;
  } catch (error) {
    handleApiError(error);
  }
}

async function del(path, payload) {
  try {
    const { data } = await client.delete(path, payload ? { data: payload } : undefined);
    return data;
  } catch (error) {
    handleApiError(error);
  }
}

export const api = {
  signup: (payload) => post('/auth/signup', payload),
  login: (payload) => post('/auth/login', payload),
  logout: () => post('/auth/logout'),

  getProducts: () => get('/products'),
  getProductById: (id) => get(`/products/${id}`),
  addProduct: (payload) => post('/products', payload),
  deleteProduct: (id) => del(`/products/${id}`),

  getCart: () => get('/cart'),
  addToCart: (payload) => post('/cart/add', payload),
  updateCart: (payload) => put('/cart/update', payload),
  removeFromCart: (payload) => del('/cart/remove', payload),

  placeOrder: (payload = {}) => post('/orders', payload),
  getOrders: () => get('/orders')
};

export { client as apiClient };