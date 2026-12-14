import apiClient from './apiClient';

export const reservationService = {
  getAllReservations: async () => {
    try {
      // Remember to omit .php based on your server settings!
      const response = await apiClient.get('/reservations'); 
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch reservations.');
    }
  },

  // NEW: Create a reservation
  createReservation: async (reservationData) => {
    try {
      const response = await apiClient.post('/reservations', reservationData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create reservation.');
    }
  },

  // NEW: Update Reservation Status
  updateStatus: async (reservationId, newStatus) => {
    try {
      const response = await apiClient.put('/reservations', {
        reservationId: reservationId,
        status: newStatus
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to update status.');
    }
  },

  deleteReservation: async (reservationId) => {
    try {
      const response = await apiClient.delete('/reservations', {
        data: { reservationId: reservationId }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to delete reservation.');
    }
  }
};
