// src/services/financialService.js
import apiClient from './apiClient';

export const financialService = {
  getInvoices: async () => {
    try {
      const response = await apiClient.get('/invoices'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch invoices.');
    }
  },

  getPayments: async () => {
    try {
      const response = await apiClient.get('/payments'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch payments.');
    }
  },
  
  recordPayment: async (paymentData) => {
    try {
      const response = await apiClient.post('/payments', paymentData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to record payment.');
    }
  },

  getNightAuditStatus: async () => {
    try {
      const response = await apiClient.get('/night-audit'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch night audit status.');
    }
  },
  
  executeNightAudit: async () => {
    try {
      const response = await apiClient.post('/night-audit'); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to execute night audit.');
    }
  },

  getPettyCash: async () => {
    const response = await apiClient.get('/petty-cash');
    return response.data.data;
  },
  addPettyCashEntry: async (entryData) => {
    const response = await apiClient.post('/petty-cash', entryData);
    return response.data;
  },
  getMoneyRequests: async () => {
    const response = await apiClient.get('/request-money');
    return response.data.data;
  },
  submitMoneyRequest: async (requestData) => {
    const response = await apiClient.post('/request-money', requestData);
    return response.data;
  }
};
