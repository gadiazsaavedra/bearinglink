import axios from 'axios';

// Determinar la URL base según el entorno
const getBaseUrl = () => {
  // En producción, usar la URL del backend desplegado
  if (process.env.NODE_ENV === 'production') {
    return 'https://tu-backend-url.com/api'; // Actualiza esto con la URL real de tu backend
  }
  // En desarrollo local
  return 'http://localhost:5002/api';
};

const api = axios.create({
  baseURL: getBaseUrl(),
  withCredentials: false // Cambiado a false para evitar problemas de CORS en diferentes dominios
});

// Interceptor para agregar el token a las solicitudes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Redirigir al login si el token es inválido
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;