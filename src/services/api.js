import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('auth_user') || '{}');
    if (user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// File Upload API
export const uploadFile = async (formData) => {
  const response = await api.post('/files/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const analyzeFile = async (fileId) => {
  const response = await api.post(`/files/${fileId}/analyze`);
  return response.data;
};

export const getFiles = async () => {
  const response = await api.get('/files');
  return response.data;
};

export const getFile = async (fileId) => {
  const response = await api.get(`/files/${fileId}`);
  return response.data;
};

export const deleteFile = async (fileId) => {
  const response = await api.delete(`/files/${fileId}`);
  return response.data;
};

export const generateDeepSummary = async (fileId) => {
  const response = await api.post(`/files/${fileId}/deep-summary`);
  return response.data;
};

// Vitals API
export const addVital = async (vitalData) => {
  const response = await api.post('/vitals', vitalData);
  return response.data;
};

export const getVitals = async (params = {}) => {
  const response = await api.get('/vitals', { params });
  return response.data;
};

export const getVital = async (vitalId) => {
  const response = await api.get(`/vitals/${vitalId}`);
  return response.data;
};

export const updateVital = async (vitalId, vitalData) => {
  const response = await api.put(`/vitals/${vitalId}`, vitalData);
  return response.data;
};

export const deleteVital = async (vitalId) => {
  const response = await api.delete(`/vitals/${vitalId}`);
  return response.data;
};

export const getVitalsStats = async (days = 30) => {
  const response = await api.get('/vitals/stats', { params: { days } });
  return response.data;
};

export const analyzeVital = async (vitalId) => {
  const response = await api.post(`/vitals/${vitalId}/analyze`);
  return response.data;
};

// Advanced Vitals Analysis APIs
export const getVitalsDashboard = async (days = 30) => {
  const response = await api.get(`/vitals/dashboard?days=${days}`);
  return response.data;
};

export const getVitalsTrends = async (days = 90) => {
  const response = await api.get(`/vitals/trends?days=${days}`);
  return response.data;
};

export const getPersonalizedRecommendations = async (days = 30) => {
  const response = await api.get(`/vitals/recommendations?days=${days}`);
  return response.data;
};

export const getVitalsAnalytics = async (days = 90) => {
  const response = await api.get(`/vitals/analytics?days=${days}`);
  return response.data;
};

// Chat API
export const chatWithAssistant = async (message, chatHistory = [], currentVitals = {}) => {
  const response = await api.post('/chat', {
    message,
    chatHistory,
    currentVitals,
  });
  return response.data;
};

export default api;
