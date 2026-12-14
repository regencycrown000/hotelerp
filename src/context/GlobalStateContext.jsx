import { createContext, useContext, useState, useEffect } from 'react';

const GlobalStateContext = createContext();

export const useGlobalState = () => useContext(GlobalStateContext);

export const GlobalProvider = ({ children }) => {
  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('global_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const json = JSON.stringify(bookings);
    if (localStorage.getItem('global_bookings') !== json) localStorage.setItem('global_bookings', json);
  }, [bookings]);

  // Pick up bookings saved by other pages or synced from other devices.
  useEffect(() => {
    const refresh = (e) => {
      const key = e.detail?.key ?? e.key;
      if (key !== 'global_bookings') return;
      const raw = localStorage.getItem('global_bookings') || '[]';
      setBookings((prev) => (JSON.stringify(prev) === raw ? prev : JSON.parse(raw)));
    };
    window.addEventListener('pms-store-change', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('pms-store-change', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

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
