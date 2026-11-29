import React, { useState, useEffect } from 'react';

export default function Settings() {
  const [formData, setFormData] = useState({
    contactReceiverEmail: '',
    contactAutoReplySubject: '',
    contactAutoReplyBody: ''
  });
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setFetching(true);
    try {
      const response = await fetch('/api/settings', {
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await response.json();
      if (response.ok && data.settings) {
        setFormData({
          contactReceiverEmail: data.settings.contactReceiverEmail || '',
          contactAutoReplySubject: data.settings.contactAutoReplySubject || '',
          contactAutoReplyBody: data.settings.contactAutoReplyBody || ''
        });
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: data.message || 'Settings saved successfully!' });
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to save settings.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="p-6 text-slate-600 text-sm font-semibold">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Email & Contact Settings</h1>
        <p className="text-sm text-gray-500">Manage inquiry receiver email and auto-reply template sent to users.</p>
      </div>

      {message.text && (
        <div
          className={`p-3 text-sm rounded-lg font-medium ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-5">
        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1">
            Admin Receiver Email (Inquiries Destination)
          </label>
          <input
            type="email"
            required
            value={formData.contactReceiverEmail}
            onChange={(e) => setFormData({ ...formData, contactReceiverEmail: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            placeholder="e.g. design@solyugenergy.com"
          />
          <span className="text-xs text-gray-400 mt-1 block">
            User inquiries submitted from the Contact Us page will be delivered to this email address.
          </span>
        </div>

        <hr className="border-gray-100" />

        <h3 className="text-base font-bold text-slate-900">User Auto-Reply Email Template</h3>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1">
            Auto-Reply Email Subject
          </label>
          <input
            type="text"
            required
            value={formData.contactAutoReplySubject}
            onChange={(e) => setFormData({ ...formData, contactAutoReplySubject: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            placeholder="e.g. We received your inquiry - Solyug Energy"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-800 mb-1">
            Auto-Reply Email Message Body
          </label>
          <textarea
            rows="8"
            required
            value={formData.contactAutoReplyBody}
            onChange={(e) => setFormData({ ...formData, contactAutoReplyBody: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-500"
            placeholder="Write template message here..."
          />
          <div className="mt-2 p-3 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-600">
            <span className="font-bold text-gray-700 block mb-1">Available Dynamic Placeholders:</span>
            <ul className="list-disc list-inside space-y-0.5 font-mono">
              <li><code className="bg-gray-200 px-1 rounded">{'{name}'}</code> - User's Full Name</li>
              <li><code className="bg-gray-200 px-1 rounded">{'{subject}'}</code> - Inquiry Subject</li>
              <li><code className="bg-gray-200 px-1 rounded">{'{message}'}</code> - User's Message</li>
            </ul>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-bold text-sm rounded-xl transition-colors cursor-pointer"
        >
          {loading ? 'Saving Settings...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
