// src/services/roomManagementService.js
import apiClient from './apiClient';

export const roomManagementService = {
  getAvailabilityCalendar: async () => {
    try {
      const response = await apiClient.get('/availability-calendar'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch availability calendar.');
    }
  },

  getRoomChart: async () => {
    try {
      const response = await apiClient.get('/room-chart'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch room chart.');
    }
  },

  getRoomAndRatePlans: async () => {
    try {
      const response = await apiClient.get('/room-rate-plan'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch room and rate plans.');
    }
  },

  getRoomsList: async () => {
    try {
      const response = await apiClient.get('/rooms-list'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch rooms list.');
    }
  },

  updateRoomStatus: async (roomId, status) => {
    try {
      const response = await apiClient.put('/room-status', { roomId, status });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update room status.');
    }
  },

  getRoomTypes: async () => {
    try {
      const response = await apiClient.get('/room-types'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch room types.');
    }
  }
};
