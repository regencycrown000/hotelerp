// src/services/rateManagementService.js
import apiClient from './apiClient';

export const rateManagementService = {
  getRateSeasons: async () => {
    try {
      const response = await apiClient.get('/rate-seasons'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch rate seasons.');
    }
  },

  getOneClickRates: async () => {
    try {
      const response = await apiClient.get('/one-click-rate'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch one click rates.');
    }
  },

  getRatesCalendar: async () => {
    try {
      const response = await apiClient.get('/rates-calendar'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch rates calendar.');
    }
  },

  getDiscounts: async () => {
    try {
      const response = await apiClient.get('/discounts'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch discounts.');
    }
  },
  
  createDiscount: async (discountData) => {
    try {
      const response = await apiClient.post('/discounts', discountData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create discount.');
    }
  },

  getOtaDiscounts: async () => {
    try {
      const response = await apiClient.get('/ota-discounts'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch OTA discounts.');
    }
  },
  
  createOtaDiscount: async (promoData) => {
    try {
      const response = await apiClient.post('/ota-discounts', promoData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create OTA discount.');
    }
  },

  getPaymentOptions: async () => {
    try {
      const response = await apiClient.get('/payment-options'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payment options.');
    }
  },
  
  createPaymentOption: async (optionData) => {
    try {
      const response = await apiClient.post('/payment-options', optionData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create payment option.');
    }
  },

  getAddOns: async () => {
    try {
      const response = await apiClient.get('/add-on-services'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch add-on services.');
    }
  },
  
  createAddOn: async (addonData) => {
    try {
      // If uploading files, this would eventually be converted to FormData
      const response = await apiClient.post('/add-on-services', addonData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create add-on service.');
    }
  },

  getMlosStopSell: async () => {
    try {
      const response = await apiClient.get('/mlos-stopsell'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch MLOS/StopSell data.');
    }
  },
  
  updateRestrictions: async (data) => {
    try {
      const response = await apiClient.post('/mlos-stopsell', data); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update restrictions.');
    }
  },

  getExpediaPromotions: async () => {
    try {
      const response = await apiClient.get('/expedia-promotion'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch Expedia promotions.');
    }
  },
  
  createExpediaPromotion: async (promoData) => {
    try {
      const response = await apiClient.post('/expedia-promotion', promoData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create Expedia promotion.');
    }
  },

  getLinkedRates: async () => {
    try {
      const response = await apiClient.get('/linked-rates'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch linked rates.');
    }
  },
  
  createLinkedRate: async (linkData) => {
    try {
      const response = await apiClient.post('/linked-rates', linkData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to link rates.');
    }
  }
};
