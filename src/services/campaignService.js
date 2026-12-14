import apiClient from './apiClient';

export const campaignService = {
  getAllCampaigns: async () => {
    try {
      const response = await apiClient.get('/campaigns'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch campaigns.');
    }
  },

  // NEW: Create a campaign
  createCampaign: async (campaignData) => {
    try {
      const response = await apiClient.post('/campaigns', campaignData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to schedule campaign.');
    }
  }
};
