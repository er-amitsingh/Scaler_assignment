import { useState, useEffect } from 'react';
import { getDefaultAvailability, updateAvailability } from '../api';
import { DAY_NAMES } from '../utils/dateUtils';

const TIMEZONES = [
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Anchorage',
  'Pacific/Honolulu',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Shanghai',
  'Asia/Kolkata',
  'Australia/Sydney',
];

export default function Availability() {
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [timezone, setTimezone] = useState('America/New_York');
  const [days, setDays] = useState(
    Array.from({ length: 7 }, (_, i) => ({
      dayOfWeek: i,
      enabled: i >= 1 && i <= 5,
      startTime: '09:00',
      endTime: '17:00',
    }))
  );

  useEffect(() => {
    loadAvailability();
  }, []);

  async function loadAvailability() {
    try {
      const data = await getDefaultAvailability();
      setSchedule(data);
      setTimezone(data.timezone);

      const updatedDays = Array.from({ length: 7 }, (_, i) => {
        const rule = data.rules.find((r) => r.dayOfWeek === i);
        return {
          dayOfWeek: i,
          enabled: !!rule,
          startTime: rule?.startTime || '09:00',
          endTime: rule?.endTime || '17:00',
        };
      });
      setDays(updatedDays);
    } catch (err) {
      console.error('Failed to load availability:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!schedule) return;
    setSaving(true);
    try {
      const rules = days
        .filter((d) => d.enabled)
        .map((d) => ({
          dayOfWeek: d.dayOfWeek,
          startTime: d.startTime,
          endTime: d.endTime,
        }));

      await updateAvailability(schedule.id, { timezone, rules });
      alert('Availability saved!');
    } catch (err) {
      alert('Failed to save availability');
    } finally {
      setSaving(false);
    }
  }

  function toggleDay(dayOfWeek) {
    setDays((prev) =>
      prev.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, enabled: !d.enabled } : d))
    );
  }

  function updateTime(dayOfWeek, field, value) {
    setDays((prev) =>
      prev.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, [field]: value } : d))
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-calendly-blue"></div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Availability</h1>
          <p className="text-gray-500 mt-1">Set when you're available for meetings.</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 bg-calendly-blue text-white text-sm font-medium rounded-full hover:bg-calendly-blue-dark transition-colors disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        {/* Timezone */}
        <div className="p-5 border-b border-gray-200">
          <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
          <select
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="w-full max-w-md px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-calendly-blue focus:border-transparent"
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>{tz.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>

        {/* Weekly hours */}
        <div className="p-5">
          <h3 className="text-sm font-medium text-gray-700 mb-4">Weekly hours</h3>
          <div className="space-y-3">
            {days.map((day) => (
              <div
                key={day.dayOfWeek}
                className="flex items-center gap-4 py-2"
              >
                {/* Toggle */}
                <button
                  type="button"
                  onClick={() => toggleDay(day.dayOfWeek)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    day.enabled ? 'bg-calendly-blue' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      day.enabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>

                {/* Day name */}
                <span className={`w-28 text-sm font-medium ${day.enabled ? 'text-gray-900' : 'text-gray-400'}`}>
                  {DAY_NAMES[day.dayOfWeek]}
                </span>

                {/* Time inputs */}
                {day.enabled ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={day.startTime}
                      onChange={(e) => updateTime(day.dayOfWeek, 'startTime', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-calendly-blue focus:border-transparent"
                    />
                    <span className="text-gray-400">-</span>
                    <input
                      type="time"
                      value={day.endTime}
                      onChange={(e) => updateTime(day.dayOfWeek, 'endTime', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-calendly-blue focus:border-transparent"
                    />
                  </div>
                ) : (
                  <span className="text-sm text-gray-400">Unavailable</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
