// src/services/managementService.js
import apiClient from './apiClient';

export const managementService = {
  getActivityLogs: async () => {
    try {
      const response = await apiClient.get('/activity-logs'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch activity logs.');
    }
  },
  
  getSettings: async () => {
    try {
      const response = await apiClient.get('/settings'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch settings.');
    }
  },

  updateSettings: async (settingsData) => {
    try {
      const response = await apiClient.post('/settings', settingsData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update settings.');
    }
  }
};
