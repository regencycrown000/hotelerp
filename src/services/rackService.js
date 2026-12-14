import apiClient from './apiClient';

export const rackService = {
  getRoomRack: async () => {
    try {
      const response = await apiClient.get('/room-rack'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch room rack data.');
    }
  }
};
