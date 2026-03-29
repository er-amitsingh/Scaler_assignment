import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getBooking } from '../api';
import { formatDate, formatTime } from '../utils/dateUtils';

export default function BookingConfirmation() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getBooking(id);
        setBooking(data);
      } catch {
        console.error('Failed to load booking');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-calendly-blue"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Booking not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 max-w-lg w-full p-8 text-center">
        {/* Success icon */}
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">You are scheduled</h1>
        <p className="text-gray-500 mb-8">
          A calendar invitation has been sent to your email address.
        </p>

        {/* Meeting details */}
        <div className="bg-gray-50 rounded-xl p-5 text-left space-y-3 mb-6">
          <div>
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">What</span>
            <p className="text-sm font-semibold text-gray-900 mt-0.5">{booking.eventType?.name}</p>
          </div>
          <div>
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">When</span>
            <p className="text-sm font-semibold text-gray-900 mt-0.5">
              {formatDate(booking.date)}
            </p>
            <p className="text-sm text-gray-600">
              {formatTime(booking.startTime)} - {formatTime(booking.endTime)} ({booking.timezone})
            </p>
          </div>
          <div>
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Who</span>
            <p className="text-sm text-gray-900 mt-0.5">
              <span className="font-semibold">{booking.eventType?.user?.name}</span> (host)
            </p>
            <p className="text-sm text-gray-900">
              <span className="font-semibold">{booking.inviteeName}</span> ({booking.inviteeEmail})
            </p>
          </div>
        </div>

        <Link
          to="/"
          className="text-sm text-calendly-blue font-medium hover:underline"
        >
          Back to scheduling page
        </Link>
      </div>
    </div>
  );
}
