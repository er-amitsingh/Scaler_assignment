import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import EventTypes from './pages/EventTypes';
import CreateEventType from './pages/CreateEventType';
import EditEventType from './pages/EditEventType';
import Availability from './pages/Availability';
import Meetings from './pages/Meetings';
import BookingPage from './pages/BookingPage';
import BookingConfirmation from './pages/BookingConfirmation';

export default function App() {
  return (
    <Routes>
      {/* Admin routes with sidebar */}
      <Route element={<Layout />}>
        <Route path="/" element={<EventTypes />} />
        <Route path="/event-types" element={<EventTypes />} />
        <Route path="/event-types/new" element={<CreateEventType />} />
        <Route path="/event-types/:id/edit" element={<EditEventType />} />
        <Route path="/availability" element={<Availability />} />
        <Route path="/meetings" element={<Meetings />} />
      </Route>

      {/* Public booking routes (no sidebar) */}
      <Route path="/book/:slug" element={<BookingPage />} />
      <Route path="/booking-confirmed/:id" element={<BookingConfirmation />} />
    </Routes>
  );
}
