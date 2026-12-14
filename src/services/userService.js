// src/services/userService.js
import apiClient from './apiClient';

export const userService = {
  getUsers: async () => {
    try {
      const response = await apiClient.get('/users'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch users.');
    }
  },
  
  addUser: async (userData) => {
    try {
      const response = await apiClient.post('/users', userData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create user account.');
    }
  },

  getRoles: async () => {
    try {
      const response = await apiClient.get('/roles-permissions'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch roles.');
    }
  },
  
  updateRolePermissions: async (roleData) => {
    try {
      const response = await apiClient.post('/roles-permissions', roleData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update permissions.');
    }
  },

  getTravelAgents: async () => {
    try {
      const response = await apiClient.get('/travel-agents'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch travel agents.');
    }
  },
  
  addTravelAgent: async (agentData) => {
    try {
      const response = await apiClient.post('/travel-agents', agentData); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to register travel agent.');
    }
  },

  getInHouseUsers: async () => {
    try {
      const response = await apiClient.get('/in-house-users'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch active sessions.');
    }
  },

  terminateSession: async (sessionId) => {
    try {
      const response = await apiClient.post('/in-house-users', { sessionId }); 
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to terminate session.');
    }
  }
};
