// src/services/integrationService.js
import apiClient from './apiClient';

export const integrationService = {
  getChannelStatus: async () => {
    try {
      const response = await apiClient.get('/channel-manager'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch channel status.');
    }
  },
  
  forceSync: async (channelId) => {
    try {
      const response = await apiClient.post('/channel-manager', { channelId }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to trigger sync.');
    }
  }
};
