// src/services/hotelDetailsService.js
import apiClient from './apiClient';

export const hotelDetailsService = {
  getGeneralDetails: async () => {
    try {
      const response = await apiClient.get('/general-details'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch general details.');
    }
  },
  
  updateGeneralDetails: async (tab, data) => {
    try {
      const response = await apiClient.post('/general-details', { tab, ...data }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update general details.');
    }
  },

  getAmenities: async () => {
    try {
      const response = await apiClient.get('/amenities'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch amenities.');
    }
  },
  
  updateAmenity: async (updateData) => {
    try {
      const response = await apiClient.post('/amenities', updateData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update amenity.');
    }
  },

  getPhotos: async () => {
    try {
      const response = await apiClient.get('/photo-gallery'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch photos.');
    }
  },
  
  uploadPhoto: async (formData) => {
    try {
      // Note: We pass formData directly and let Axios handle the multipart headers
      const response = await apiClient.post('/photo-gallery', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to upload photo.');
    }
  },

  getPropertyPolicy: async () => {
    try {
      const response = await apiClient.get('/property-policy'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch property policy.');
    }
  },
  
  updatePropertyPolicy: async (policyData) => {
    try {
      const response = await apiClient.post('/property-policy', policyData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update property policy.');
    }
  },

  getSystemSettings: async () => {
    try {
      const response = await apiClient.get('/system-settings'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch system settings.');
    }
  },
  
  updateSystemSetting: async (key, value) => {
    try {
      const response = await apiClient.post('/system-settings', { key, value }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update system setting.');
    }
  },

  getOtaCredentials: async () => {
    try {
      const response = await apiClient.get('/ota-credentials'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch OTA credentials.');
    }
  }
};
