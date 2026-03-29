const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request(url, options = {}) {
  const res = await fetch(`${API_BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// Event Types
export const getEventTypes = () => request('/event-types');
export const getEventType = (id) => request(`/event-types/${id}`);
export const getEventTypeBySlug = (slug) => request(`/event-types/slug/${slug}`);
export const createEventType = (data) =>
  request('/event-types', { method: 'POST', body: JSON.stringify(data) });
export const updateEventType = (id, data) =>
  request(`/event-types/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteEventType = (id) =>
  request(`/event-types/${id}`, { method: 'DELETE' });

// Availability
export const getAvailability = () => request('/availability');
export const getDefaultAvailability = () => request('/availability/default');
export const getUserAvailability = (userId) => request(`/availability/user/${userId}`);
export const updateAvailability = (id, data) =>
  request(`/availability/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const addDateOverride = (scheduleId, data) =>
  request(`/availability/${scheduleId}/overrides`, { method: 'POST', body: JSON.stringify(data) });
export const deleteDateOverride = (id) =>
  request(`/availability/overrides/${id}`, { method: 'DELETE' });

// Bookings
export const getAvailableSlots = (eventTypeId, date) =>
  request(`/bookings/available-slots?eventTypeId=${eventTypeId}&date=${date}`);
export const createBooking = (data) =>
  request('/bookings', { method: 'POST', body: JSON.stringify(data) });
export const getMeetings = (status) =>
  request(`/bookings/meetings${status ? `?status=${status}` : ''}`);
export const getBooking = (id) => request(`/bookings/${id}`);
export const cancelBooking = (id) =>
  request(`/bookings/${id}/cancel`, { method: 'PATCH' });
