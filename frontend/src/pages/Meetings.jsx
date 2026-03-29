import { useState, useEffect } from 'react';
import { getMeetings, cancelBooking } from '../api';
import { formatDate, formatTime } from '../utils/dateUtils';

export default function Meetings() {
  const [tab, setTab] = useState('upcoming');
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMeetings();
  }, [tab]);

  async function loadMeetings() {
    setLoading(true);
    try {
      const data = await getMeetings(tab);
      setMeetings(data);
    } catch (err) {
      console.error('Failed to load meetings:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCancel(id) {
    if (!window.confirm('Are you sure you want to cancel this meeting?')) return;
    try {
      await cancelBooking(id);
      loadMeetings();
    } catch (err) {
      alert('Failed to cancel meeting');
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Meetings</h1>
        <p className="text-gray-500 mt-1">View and manage your scheduled meetings.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        {['upcoming', 'past'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors capitalize ${
              tab === t
                ? 'border-calendly-blue text-calendly-blue'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Meetings List */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-calendly-blue"></div>
        </div>
      ) : meetings.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No {tab} meetings
          </h3>
          <p className="text-gray-500">
            {tab === 'upcoming'
              ? "You don't have any upcoming meetings."
              : "You don't have any past meetings."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map((meeting) => (
            <div
              key={meeting.id}
              className={`bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4 ${
                meeting.status === 'cancelled' ? 'opacity-60' : ''
              }`}
            >
              {/* Color bar */}
              <div
                className="w-1.5 h-16 rounded-full flex-shrink-0 mt-0.5"
                style={{ backgroundColor: meeting.eventType?.color || '#0069ff' }}
              />

              {/* Meeting Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-gray-900">
                    {meeting.eventType?.name}
                  </h3>
                  {meeting.status === 'cancelled' && (
                    <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-700 rounded-full">
                      Cancelled
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {formatDate(meeting.date)} &bull; {formatTime(meeting.startTime)} - {formatTime(meeting.endTime)}
                </p>
                <div className="flex items-center gap-4 mt-2">
                  <span className="text-sm text-gray-500">
                    <span className="font-medium text-gray-700">{meeting.inviteeName}</span> &bull; {meeting.inviteeEmail}
                  </span>
                </div>
              </div>

              {/* Actions */}
              {tab === 'upcoming' && meeting.status === 'scheduled' && (
                <button
                  onClick={() => handleCancel(meeting.id)}
                  className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
