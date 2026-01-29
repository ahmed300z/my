import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api'
});

// Flag to track if we're using demo mode
let isDemoMode = false;

// Check if we should use demo mode
api.interceptors.request.use(async (config) => {
  if (!isDemoMode && config.url?.startsWith('/auth')) {
    try {
      // Try to ping the main API first for auth endpoints
      await api.get('/products');
    } catch (error) {
      // If main API fails, switch to demo mode
      console.log('Switching to demo mode');
      isDemoMode = true;
    }
  }
  
  // If in demo mode, redirect to demo routes
  if (isDemoMode && config.url?.startsWith('/')) {
    config.url = `/demo${config.url}`;
  }
  
  return config;
});

// Export configured axios instance
export default api;
