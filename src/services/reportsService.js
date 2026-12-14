// src/services/reportsService.js
import apiClient from './apiClient';

export const reportsService = {
  getDashboardData: async () => {
    try {
      const response = await apiClient.get('/reports-dashboard'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch reports data.');
    }
  }
};
