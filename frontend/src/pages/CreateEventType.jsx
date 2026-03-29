import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEventType } from '../api';

const COLORS = ['#0069ff', '#7b2ff7', '#ff6b00', '#e5383b', '#2d6a4f', '#e85d04', '#0077b6', '#6c757d'];

export default function CreateEventType() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    duration: 30,
    color: '#0069ff',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleNameChange(e) {
    const name = e.target.value;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    setForm((prev) => ({ ...prev, name, slug }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!form.name || !form.slug || !form.duration) {
      setError('Please fill in all required fields.');
      return;
    }
    setSaving(true);
    try {
      await createEventType(form);
      navigate('/event-types');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">New Event Type</h1>
        <p className="text-gray-500 mt-1">Create a new event type for people to book.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
        )}

        {/* Event Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Event name *</label>
          <input
            type="text"
            value={form.name}
            onChange={handleNameChange}
            placeholder="e.g., 30 Minute Meeting"
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-calendly-blue focus:border-transparent"
            required
          />
        </div>

        {/* URL Slug */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">URL slug *</label>
          <div className="flex items-center">
            <span className="text-sm text-gray-500 mr-1">/book/</span>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') }))}
              placeholder="30-minute-meeting"
              className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-calendly-blue focus:border-transparent"
              required
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="A brief description of this meeting..."
            rows={3}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-calendly-blue focus:border-transparent resize-none"
          />
        </div>

        {/* Duration */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes) *</label>
          <select
            value={form.duration}
            onChange={(e) => setForm((prev) => ({ ...prev, duration: parseInt(e.target.value) }))}
            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-calendly-blue focus:border-transparent"
          >
            <option value={15}>15 minutes</option>
            <option value={30}>30 minutes</option>
            <option value={45}>45 minutes</option>
            <option value={60}>60 minutes</option>
            <option value={90}>90 minutes</option>
            <option value={120}>120 minutes</option>
          </select>
        </div>

        {/* Color */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
          <div className="flex gap-3">
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, color }))}
                className={`w-8 h-8 rounded-full transition-transform ${
                  form.color === color ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-calendly-blue text-white text-sm font-medium rounded-full hover:bg-calendly-blue-dark transition-colors disabled:opacity-50"
          >
            {saving ? 'Creating...' : 'Create Event Type'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/event-types')}
            className="px-6 py-2.5 text-gray-600 text-sm font-medium rounded-full hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
