// src/services/inventoryService.js
import apiClient from './apiClient';

export const inventoryService = {
  getInventoryDashboard: async () => {
    try {
      const response = await apiClient.get('/inventory-dashboard'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch inventory.');
    }
  },
  
  adjustStock: async (id, newStock) => {
    try {
      const response = await apiClient.post('/inventory-dashboard', { id, newStock }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to adjust stock.');
    }
  },

  getProducts: async () => {
    try {
      const response = await apiClient.get('/inventory-products'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch products.');
    }
  },
  
  addProduct: async (productData) => {
    try {
      const response = await apiClient.post('/inventory-products', productData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to add product.');
    }
  },

  getSuppliers: async () => {
    try {
      const response = await apiClient.get('/inventory-suppliers'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch suppliers.');
    }
  },
  
  addSupplier: async (supplierData) => {
    try {
      const response = await apiClient.post('/inventory-suppliers', supplierData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to add supplier.');
    }
  },

  getStockInFormData: async () => {
    try {
      const response = await apiClient.get('/inventory-stock-in'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch form data.');
    }
  },
  
  receiveStock: async (stockData) => {
    try {
      const response = await apiClient.post('/inventory-stock-in', stockData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to receive stock.');
    }
  },

  getStockOutFormData: async () => {
    try {
      const response = await apiClient.get('/inventory-stock-out'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch stock out data.');
    }
  },
  
  issueStock: async (stockData) => {
    try {
      const response = await apiClient.post('/inventory-stock-out', stockData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to issue stock.');
    }
  }
};
