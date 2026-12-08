/**
 * Cliente HTTP centralizado con Axios e interceptores JWT.
 *
 * Lee la URL base del backend desde VITE_API_URL, inyecta automáticamente la
 * cabecera Authorization: Bearer <access_token> y renueva el token ante errores 401.
 */

import axios from 'axios';
import {
  clearTokens,
  getAccessToken,
  getRefreshToken,
  saveTokens,
} from '../utils/auth';

// URL del backend configurada por variable de entorno (fallback local para desarrollo)
const rawBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

// Instancia principal de Axios usada en toda la aplicación
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Control de cola para evitar múltiples peticiones simultáneas de /token/refresh/
let isRefreshing = false;
let failedQueue = [];

function processQueue(error, newAccessToken = null) {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(newAccessToken);
    }
  });
  failedQueue = [];
}

// Interceptor de solicitud: adjunta el token JWT en cada llamada protegida
apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de respuesta: gestiona tokens expirados (HTTP 401) con refresh automático
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const isAuthEndpoint =
      originalRequest?.url?.includes('/token/') ||
      originalRequest?.url?.includes('/token/refresh/');

    if (status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
      const refreshToken = getRefreshToken();

      if (!refreshToken) {
        clearTokens();
        window.dispatchEvent(new CustomEvent('auth:expired'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((newToken) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await axios.post(`${API_BASE_URL}/token/refresh/`, {
          refresh: refreshToken,
        });
        const newAccess = refreshResponse.data.access;
        saveTokens(newAccess, refreshToken);
        processQueue(null, newAccess);
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearTokens();
        window.dispatchEvent(new CustomEvent('auth:expired'));
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ==============================================================================
// SERVICIOS DE AUTENTICACIÓN JWT
// ==============================================================================

/** Inicia sesión enviando username y password a /api/token/. */
export async function loginApi(username, password) {
  const response = await apiClient.post('/token/', { username, password });
  return response.data;
}

// ==============================================================================
// SERVICIOS CRUD GENÉRICOS PARA LOS 4 RECURSOS RESTFUL
// ==============================================================================

function createCrudService(resource) {
  return {
    list: async (params = {}) => {
      const res = await apiClient.get(`/${resource}/`, { params });
      return Array.isArray(res.data) ? res.data : res.data?.results || [];
    },
    get: async (id) => {
      const res = await apiClient.get(`/${resource}/${id}/`);
      return res.data;
    },
    create: async (payload) => {
      const res = await apiClient.post(`/${resource}/`, payload);
      return res.data;
    },
    update: async (id, payload) => {
      const res = await apiClient.put(`/${resource}/${id}/`, payload);
      return res.data;
    },
    remove: async (id) => {
      await apiClient.delete(`/${resource}/${id}/`);
    },
  };
}

export const marcasService = createCrudService('marcas');
export const vehiculosService = createCrudService('vehiculos');
export const clientesService = createCrudService('clientes');
export const ventasService = createCrudService('ventas');

export default apiClient;
