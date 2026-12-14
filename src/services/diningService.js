// src/services/diningService.js
import apiClient from './apiClient';

export const diningService = {
  getMenuItems: async () => {
    try {
      const response = await apiClient.get('/pos-items'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch menu items.');
    }
  },
  
  submitOrder: async (orderPayload) => {
    try {
      const response = await apiClient.post('/pos-items', orderPayload); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to process order.');
    }
  },
  getHistory: async () => {
    const res = await apiClient.get('/dining-management?action=history');
    return res.data.data;
  },
  getActiveTabs: async () => {
    const res = await apiClient.get('/dining-management?action=tabs');
    return res.data.data;
  },
  addMenuItem: async (itemData) => {
    const res = await apiClient.post('/dining-management?action=add_item', itemData);
    return res.data;
  },
  closeTab: async (tabId) => {
    const res = await apiClient.post('/dining-management?action=close_tab', { tabId });
    return res.data;
  }
};
