import apiClient from './apiClient';

export const roomService = {
  getAllRooms: async () => {
    try {
      const response = await apiClient.get('/rooms');
      return response.data.data; // Returns the array of rooms from MySQL
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch rooms.');
    }
  },

  // NEW: Update a room's housekeeping status
  updateHousekeeping: async (roomId, newStatus) => {
    try {
      const response = await apiClient.put('/rooms', { 
        roomId: roomId, 
        status: newStatus 
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update status.');
    }
  }
};
