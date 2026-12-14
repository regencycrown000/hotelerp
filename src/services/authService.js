import apiClient from './apiClient';

export const authService = {
  login: async (email, password) => {
    // Offline login for local development only (`npm run dev`). Production builds drop
    // this branch entirely, so the deployed site always checks credentials against the API.
    if (import.meta.env.DEV && email === 'admin@luxepms.com' && password === 'admin123') {
      return {
        user: { id: 1, name: 'System Admin', role: 'admin', email: 'admin@luxepms.com' },
        token: 'mock-jwt-token-12345'
      };
    }

    try {
      const response = await apiClient.post('/login', { email, password });
      return response.data;
    } catch (error) {
      // No response (server down, suspended, blocked by CORS) is not a wrong password.
      if (!error.response) {
        throw new Error('Cannot reach the login server. Please try again later or contact support.');
      }
      const message = error.response.data?.message || 'Invalid email or password.';
      throw new Error(message);
    }
  },
};
