// src/services/housekeepingService.js
import apiClient from './apiClient';

export const housekeepingService = {
  getSetupData: async () => {
    try {
      const response = await apiClient.get('/housekeeping-setup'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch setup data.');
    }
  },
  
  saveSetupMappings: async (mappings) => {
    try {
      const response = await apiClient.post('/housekeeping-setup', mappings); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to save setup data.');
    }
  },

  getHousekeepingDashboard: async () => {
    try {
      const response = await apiClient.get('/housekeeping-dashboard'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch dashboard data.');
    }
  },

  updateDashboardStatus: async (roomId, newStatus) => {
    try {
      const response = await apiClient.put('/housekeeping-dashboard', { roomId, status: newStatus }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update status.');
    }
  },

  getCleaningTasks: async () => {
    try {
      const response = await apiClient.get('/cleaning-tasks'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch cleaning tasks.');
    }
  },

  updateTask: async (taskId, updateData) => {
    try {
      const response = await apiClient.put('/cleaning-tasks', { taskId, ...updateData }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update task.');
    }
  },

  getRoomsForInspection: async () => {
    try {
      const response = await apiClient.get('/room-inspection'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch inspection list.');
    }
  },

  submitInspectionResult: async (inspectionId, result, notes) => {
    try {
      const response = await apiClient.post('/room-inspection', { inspectionId, result, notes }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to submit inspection.');
    }
  },

  getMaintenanceTasks: async () => {
    try {
      const response = await apiClient.get('/maintenance'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch maintenance tasks.');
    }
  },

  updateMaintenanceTask: async (ticketId, newStatus) => {
    try {
      const response = await apiClient.put('/maintenance', { ticketId, status: newStatus }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update maintenance task.');
    }
  },

  getLostFoundItems: async () => {
    try {
      const response = await apiClient.get('/lost-found'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch lost and found items.');
    }
  },
  
  logItem: async (itemData) => {
    try {
      const response = await apiClient.post('/lost-found', itemData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to log item.');
    }
  }
};
