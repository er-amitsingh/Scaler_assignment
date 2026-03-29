import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEventTypeBySlug, getAvailableSlots, getUserAvailability, createBooking } from '../api';
import Calendar from '../components/Calendar';
import { formatDate, formatTime } from '../utils/dateUtils';

export default function BookingPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [eventType, setEventType] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [availableDays, setAvailableDays] = useState(null);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [booking, setBooking] = useState(false);
  const [form, setForm] = useState({ name: '', email: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    loadEventType();
  }, [slug]);

  async function loadEventType() {
    try {
      const data = await getEventTypeBySlug(slug);
      setEventType(data);

      // Load availability to know which days are available
      const availability = await getUserAvailability(data.userId);
      if (availability?.rules) {
        const daysSet = new Set(availability.rules.map((r) => r.dayOfWeek));
        setAvailableDays(daysSet);
      }
    } catch {
      setError('Event type not found');
    } finally {
      setLoading(false);
    }
  }

  async function handleDateSelect(date) {
    setSelectedDate(date);
    setSelectedSlot(null);
    setShowForm(false);
    setSlotsLoading(true);
    try {
      const data = await getAvailableSlots(eventType.id, date);
      setSlots(data);
    } catch {
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  }

  function handleSlotSelect(slot) {
    setSelectedSlot(slot);
    setShowForm(true);
  }

  async function handleBook(e) {
    e.preventDefault();
    if (!form.name || !form.email) return;
    setBooking(true);
    try {
      const result = await createBooking({
        eventTypeId: eventType.id,
        inviteeName: form.name,
        inviteeEmail: form.email,
        date: selectedDate,
        startTime: selectedSlot.startTime,
        endTime: selectedSlot.endTime,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      navigate(`/booking-confirmed/${result.id}`);
    } catch (err) {
      alert(err.message || 'Failed to book. The slot may have been taken.');
      // Refresh slots
      handleDateSelect(selectedDate);
    } finally {
      setBooking(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-calendly-blue"></div>
      </div>
    );
  }

  if (error || !eventType) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Event not found</h2>
          <p className="text-gray-500">This booking link may be invalid.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 max-w-4xl w-full overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* Left panel - Event info */}
          <div className="md:w-72 p-6 border-b md:border-b-0 md:border-r border-gray-200">
            <button
              onClick={() => {
                if (showForm) {
                  setShowForm(false);
                } else if (selectedDate) {
                  setSelectedDate(null);
                  setSlots([]);
                }
              }}
              className={`mb-4 p-1.5 rounded-full hover:bg-gray-100 transition-colors ${
                !selectedDate && !showForm ? 'invisible' : ''
              }`}
            >
              <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
              </svg>
            </button>

            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: eventType.color }}
              />
              <span className="text-sm text-gray-500">{eventType.user?.name}</span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 mb-2">{eventType.name}</h1>

            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {eventType.duration} min
              </div>
              {selectedDate && (
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                  {formatDate(selectedDate)}
                </div>
              )}
              {selectedSlot && (
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {formatTime(selectedSlot.startTime)} - {formatTime(selectedSlot.endTime)}
                </div>
              )}
            </div>

            {eventType.description && (
              <p className="text-sm text-gray-500 mt-4 pt-4 border-t border-gray-200">
                {eventType.description}
              </p>
            )}
          </div>

          {/* Right panel */}
          <div className="flex-1 p-6">
            {showForm ? (
              /* Booking form */
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Enter Details</h2>
                <form onSubmit={handleBook} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Your name"
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-calendly-blue focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="your@email.com"
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-calendly-blue focus:border-transparent"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={booking}
                    className="w-full py-3 bg-calendly-blue text-white text-sm font-semibold rounded-full hover:bg-calendly-blue-dark transition-colors disabled:opacity-50 mt-2"
                  >
                    {booking ? 'Scheduling...' : 'Schedule Event'}
                  </button>
                </form>
              </div>
            ) : (
              /* Calendar + Time slots */
              <div className="flex flex-col md:flex-row gap-6">
                {/* Calendar */}
                <div className="flex-1">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Select a Date & Time</h2>
                  <Calendar
                    selectedDate={selectedDate}
                    onSelectDate={handleDateSelect}
                    availableDays={availableDays}
                  />
                </div>

                {/* Time slots */}
                {selectedDate && (
                  <div className="md:w-48">
                    <h3 className="text-sm font-medium text-gray-700 mb-3">
                      {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </h3>
                    {slotsLoading ? (
                      <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-calendly-blue"></div>
                      </div>
                    ) : slots.length === 0 ? (
                      <p className="text-sm text-gray-500 py-4">No available times</p>
                    ) : (
                      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                        {slots.map((slot) => (
                          <button
                            key={slot.startTime}
                            onClick={() => handleSlotSelect(slot)}
                            className="w-full py-2.5 px-3 border border-calendly-blue text-calendly-blue text-sm font-semibold rounded-lg hover:bg-calendly-blue hover:text-white transition-colors"
                          >
                            {formatTime(slot.startTime)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
