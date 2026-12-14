import { createHashRouter, Navigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout/AuthLayout';
import AdminLayout from '../layouts/AdminLayout/AdminLayout';
import ErrorLayout from '../layouts/ErrorLayout/ErrorLayout';

// Shared Placeholder Component for new routes
import PlaceholderPage from '../components/common/PlaceholderPage';

// --- EXISTING IMPLEMENTED COMPONENTS ---
import Login from '../modules/auth/pages/Login';
import Dashboard from '../modules/dashboard/pages/Dashboard';
import RoomRack from '../modules/frontdesk/pages/RoomRack';
import RoomsList from '../modules/roomManagement/pages/RoomsList';
import RoomTypes from '../modules/roomManagement/pages/RoomTypes';
import RoomStatus from '../modules/roomManagement/pages/RoomStatus';
import RateSeason from '../modules/rateManagement/pages/RateSeason';
import OneClickRate from '../modules/rateManagement/pages/OneClickRate';
import RatesCalendar from '../modules/rateManagement/pages/RatesCalendar';
import Discounts from '../modules/rateManagement/pages/Discounts';
import OtaDiscounts from '../modules/rateManagement/pages/OtaDiscounts';
import PaymentOptions from '../modules/rateManagement/pages/PaymentOptions';
import AddOnServices from '../modules/rateManagement/pages/AddOnServices';
import MlosStopSell from '../modules/rateManagement/pages/MlosStopSell';
import ExpediaPromotion from '../modules/rateManagement/pages/ExpediaPromotion';
import LinkedRates from '../modules/rateManagement/pages/LinkedRates';
import HousekeepingSetup from '../modules/housekeeping/pages/HousekeepingSetup';
import CleaningTasks from '../modules/housekeeping/pages/CleaningTasks';
import RoomInspection from '../modules/housekeeping/pages/RoomInspection';
import Maintenance from '../modules/housekeeping/pages/Maintenance';
import LostAndFound from '../modules/housekeeping/pages/LostAndFound';
import GeneralDetails from '../modules/hotelDetails/pages/GeneralDetails';
import Amenities from '../modules/hotelDetails/pages/Amenities';
import PhotoGallery from '../modules/hotelDetails/pages/PhotoGallery';
import PropertyPolicy from '../modules/hotelDetails/pages/PropertyPolicy';
import SystemSettings from '../modules/hotelDetails/pages/SystemSettings';
import Support from '../modules/hotelDetails/pages/Support';
import ServiceTerminal from '../modules/dining/pages/ServiceTerminal';
import MenuSetup from '../modules/dining/pages/MenuSetup';
import ActiveTabs from '../modules/dining/pages/ActiveTabs';
import OrderHistory from '../modules/dining/pages/OrderHistory';
import GuestList from '../modules/guests/pages/GuestList';
import GuestProfile from '../modules/guests/pages/GuestProfile';
import ReservationList from '../modules/reservations/pages/ReservationList';
import CreateReservation from '../modules/reservations/pages/CreateReservation';
import HoldBooking from '../modules/reservations/pages/HoldBooking';
import ReservationDetails from '../modules/reservations/pages/ReservationDetails';
import BookingCalendar from '../modules/reservations/pages/BookingCalendar';
import BookingReport from '../modules/reservations/pages/BookingReport';
import CreditReport from '../modules/reservations/pages/CreditReport';
import TodaysActivity from '../modules/reservations/pages/TodaysActivity';
import AvailabilityCalendar from '../modules/roomManagement/pages/AvailabilityCalendar';
import RoomChart from '../modules/roomManagement/pages/RoomChart';
import RoomAndRatePlan from '../modules/roomManagement/pages/RoomAndRatePlan';
import BookingsList from '../modules/bookings/pages/BookingsList';
import BookingDetails from '../modules/bookings/pages/BookingDetails';
import CheckIn from '../modules/frontdesk/pages/CheckIn';
import CheckInFlow from '../modules/checkin/pages/CheckInFlow';
import CheckOut from '../modules/frontdesk/pages/CheckOut';
import CheckOutFlow from '../modules/checkout/pages/CheckOutFlow';
import HousekeepingDashboard from '../modules/housekeeping/pages/HousekeepingDashboard';
import HousekeepingStaff from '../modules/housekeeping/pages/HousekeepingStaff';
import PaymentsList from '../modules/payments/pages/PaymentsList';
import InvoicesList from '../modules/invoices/pages/InvoicesList';
import POSDashboard from '../modules/pos/pages/POSDashboard';
import InventoryDashboard from '../modules/inventory/pages/InventoryDashboard';
import Products from '../modules/inventory/pages/Products';
import Suppliers from '../modules/inventory/pages/Suppliers';
import StockIn from '../modules/inventory/pages/StockIn';
import StockOut from '../modules/inventory/pages/StockOut';
import ReportsDashboard from '../modules/reports/pages/ReportsDashboard';
import ReportPage, { REPORT_KINDS } from '../modules/reports/pages/ReportPage';
import TodayInOut from '../modules/bookings/pages/TodayInOut';
import NightAuditDashboard from '../modules/night-audit/pages/NightAuditDashboard';
import PettyCash from '../modules/financial/pages/PettyCash';
import RequestMoney from '../modules/financial/pages/RequestMoney';
import CRMDashboard from '../modules/crm/pages/CRMDashboard';
import UsersList from '../modules/users/pages/UsersList';
import RolesPermissions from '../modules/roles/pages/RolesPermissions';
import TravelAgents from '../modules/users/pages/TravelAgents';
import InHouseUsers from '../modules/users/pages/InHouseUsers';
import SettingsDashboard from '../modules/settings/pages/SettingsDashboard';
import Properties from '../modules/management/pages/Properties';
import ActivityLogsList from '../modules/activity-logs/pages/ActivityLogsList';
import CampaignList from '../modules/campaigns/pages/CampaignList';
import CreateCampaign from '../modules/campaigns/pages/CreateCampaign';
import ChannelManager from '../modules/rateManagement/pages/ChannelManager';
import GuestDashboard from '../modules/guestPortal/pages/GuestDashboard';
import WebCheckIn from '../modules/guestPortal/pages/WebCheckIn';
import HotelWidget from '../modules/guestPortal/pages/HotelWidget';
import GuestFoodOrder from '../modules/guestPortal/pages/GuestFoodOrder';
import GuestBill from '../modules/guestPortal/pages/GuestBill';
import GuestRequests from '../modules/guestPortal/pages/GuestRequests';
import FinancialReport from '../modules/financial/pages/FinancialReport';
import WhatsAppAutomations from '../modules/communications/pages/WhatsAppAutomations';

const router = createHashRouter([
  {
    path: '/',
    element: <Navigate to="/dashboard" replace />
  },
  {
    path: '/guest-portal',
    element: <GuestDashboard />
  },
  {
    path: '/guest-portal/food',
    element: <GuestFoodOrder />
  },
  {
    path: '/guest-portal/bill',
    element: <GuestBill />
  },
  {
    path: '/guest-portal/requests',
    element: <GuestRequests />
  },
  {
    path: '/web-checkin',
    element: <WebCheckIn />
  },
  {
    path: '/widget/search',
    element: <HotelWidget mode="search" />
  },
  {
    path: '/widget/rates',
    element: <HotelWidget mode="rates" />
  },
  {
    path: '/housekeeping-app',
    element: <HousekeepingStaff />
  },
  {
    path: '/auth',
    element: <AuthLayout />,
    errorElement: <ErrorLayout />,
    children: [
      { path: 'login', element: <Login /> }
    ]
  },
  {
    path: '/',
    element: <AdminLayout />,
    errorElement: <ErrorLayout />,
    children: [
      // 1. FRONT DESK
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'check-in', element: <CheckIn /> },
      { path: 'check-in/:id', element: <CheckInFlow /> },
      { path: 'check-out', element: <CheckOut /> },
      { path: 'check-out/:id', element: <CheckOutFlow /> },
      { path: 'front-desk/room-rack', element: <RoomRack /> },
      { path: 'reservations', element: <ReservationList /> },
      { path: 'reservations/:id', element: <ReservationDetails /> },

      // 2. BOOKINGS
      { path: 'bookings/create', element: <CreateReservation /> },
      { path: 'bookings/hold', element: <HoldBooking /> },
      { path: 'reservations/calendar', element: <BookingCalendar /> },
      { path: 'bookings', element: <BookingsList /> },
      { path: 'bookings/:id', element: <BookingDetails /> },
      { path: 'reservations/report', element: <BookingReport /> },
      { path: 'bookings/today', element: <TodaysActivity /> },
      { path: 'bookings/today-in-out', element: <TodayInOut /> },
      { path: 'reservations/credit', element: <CreditReport /> },

      // 3. GUESTS & MARKETING
      { path: 'guests', element: <GuestList /> },
      { path: 'guests/directory', element: <GuestList /> },
      { path: 'guests/:id', element: <GuestProfile /> },
      { path: 'guests/crm', element: <CRMDashboard /> },
      { path: 'crm', element: <CRMDashboard /> },
      { path: 'campaigns/dashboard', element: <CampaignList /> },
      { path: 'campaigns/create', element: <CreateCampaign /> },

      // 4. ROOM MANAGEMENT
      { path: 'room-management/list', element: <RoomsList /> },
      { path: 'room-management/status', element: <RoomStatus /> },
      { path: 'room-management/types', element: <RoomTypes /> },
      { path: 'room-management/availability', element: <AvailabilityCalendar /> },
      { path: 'room-management/chart', element: <RoomChart /> },
      { path: 'room-management/rate-plan', element: <RoomAndRatePlan /> },

      // 5. RATE MANAGEMENT
      { path: 'rate-management/rates', element: <RatesCalendar /> },
      { path: 'rate-management/season', element: <RateSeason /> },
      { path: 'rate-management/one-click', element: <OneClickRate /> },
      { path: 'rate-management/discounts', element: <Discounts /> },
      { path: 'rate-management/ota-discounts', element: <OtaDiscounts /> },
      { path: 'rate-management/payment-options', element: <PaymentOptions /> },
      { path: 'rate-management/addons', element: <AddOnServices /> },
      { path: 'rate-management/mlos', element: <MlosStopSell /> },
      { path: 'rate-management/expedia', element: <ExpediaPromotion /> },
      { path: 'rate-management/linked', element: <LinkedRates /> },
      { path: 'channel-manager', element: <ChannelManager /> },

      // 6. HOUSEKEEPING
      { path: 'housekeeping', element: <HousekeepingDashboard /> },
      { path: 'housekeeping/tasks', element: <CleaningTasks /> },
      { path: 'housekeeping/inspection', element: <RoomInspection /> },
      { path: 'housekeeping/setup', element: <HousekeepingSetup /> },
      { path: 'housekeeping/maintenance', element: <Maintenance /> },
      { path: 'lost-and-found', element: <LostAndFound /> },

      // 7. HOTEL DETAILS
      { path: 'hotel/general', element: <GeneralDetails /> },
      { path: 'hotel/amenities', element: <Amenities /> },
      { path: 'hotel/photos', element: <PhotoGallery /> },
      { path: 'hotel/policies', element: <PropertyPolicy /> },
      { path: 'hotel/support', element: <Support /> },

      // 8. DINING & AMENITIES
      { path: 'dining/terminal', element: <ServiceTerminal /> },
      { path: 'dining/items', element: <MenuSetup /> },
      { path: 'dining/orders', element: <OrderHistory /> },
      { path: 'dining/active-tabs', element: <ActiveTabs /> },

      // 9. INVENTORY
      { path: 'inventory', element: <InventoryDashboard /> },
      { path: 'inventory/dashboard', element: <InventoryDashboard /> },
      { path: 'inventory/products', element: <Products /> },
      { path: 'inventory/suppliers', element: <Suppliers /> },
      { path: 'inventory/stock-in', element: <StockIn /> },
      { path: 'inventory/stock-out', element: <StockOut /> },

      // 10. FINANCIAL
      { path: 'payments', element: <PaymentsList /> },
      { path: 'invoices', element: <InvoicesList /> },
      { path: 'financial/reports', element: <FinancialReport /> },
      { path: 'night-audit', element: <NightAuditDashboard /> },
      { path: 'petty-cash', element: <PettyCash /> },
      { path: 'request-money', element: <RequestMoney /> },

      // 11. REPORTS
      { path: 'reports', element: <ReportsDashboard /> },
      { path: 'reports/dashboard', element: <ReportsDashboard /> },
      { path: 'reports-dashboard', element: <ReportsDashboard /> },
      ...REPORT_KINDS.map((kind) => ({ path: `reports/${kind}`, element: <ReportPage key={kind} kind={kind} /> })),

      // 12. USER MANAGEMENT
      { path: 'users', element: <UsersList /> },
      { path: 'roles', element: <RolesPermissions /> },
      { path: 'travel-agents', element: <TravelAgents /> },
      { path: 'in-house-users', element: <InHouseUsers /> },

      // 14. MANAGEMENT
      { path: 'properties', element: <Properties /> },
      { path: 'activity-logs', element: <ActivityLogsList /> },
      { path: 'settings', element: <SettingsDashboard /> },
      
      // 15. COMMUNICATIONS
      { path: 'communications/whatsapp', element: <WhatsAppAutomations /> },
    ]
  },
  {
    path: '*',
    element: <ErrorLayout code={404} message="Page not found" />
  }
]);

export default router;
