import apiClient from './apiClient';

export const dashboardService = {
  getKPIs: async () => {
    try {
      const response = await apiClient.get('/dashboard'); // No .php!
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch dashboard metrics.');
    }
  }
};
