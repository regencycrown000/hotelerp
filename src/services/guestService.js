import apiClient from './apiClient';

export const guestService = {
  getAllGuests: async () => {
    try {
      const response = await apiClient.get('/guests'); // No .php!
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch guests.');
    }
  },
  
  // NEW: Add a POST request to create a guest
  createGuest: async (guestData) => {
    try {
      const response = await apiClient.post('/guests', guestData);
      return response.data; // Returns the success message
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to create guest.');
    }
  }
};
