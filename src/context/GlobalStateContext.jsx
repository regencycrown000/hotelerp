import { createContext, useContext, useState, useEffect } from 'react';

const GlobalStateContext = createContext();

export const useGlobalState = () => useContext(GlobalStateContext);

export const GlobalProvider = ({ children }) => {
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('global_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('global_bookings', JSON.stringify(bookings));
  }, [bookings]);

  const addBooking = (newBooking) => {
    setBookings((prev) => [newBooking, ...prev]);
  };

  const updateBookingStatus = (id, newStatus) => {
    setBookings((prev) => 
      prev.map(booking => booking.id === id ? { ...booking, status: newStatus } : booking)
    );
  };

  const updatePaymentStatus = (id, newStatus) => {
    setBookings((prev) => 
      prev.map(booking => booking.id === id ? { ...booking, paymentStatus: newStatus } : booking)
    );
  };

  const updateBooking = (id, updatedBooking) => {
    setBookings((prev) => 
      prev.map(booking => booking.id === id ? updatedBooking : booking)
    );
  };

  const deleteBooking = (id) => {
    setBookings((prev) => prev.filter(booking => booking.id !== id));
  };

  const value = {
    bookings,
    addBooking,
    updateBookingStatus,
    updatePaymentStatus,
    updateBooking,
    deleteBooking
  };

  return (
    <GlobalStateContext.Provider value={value}>
      {children}
    </GlobalStateContext.Provider>
  );
};
