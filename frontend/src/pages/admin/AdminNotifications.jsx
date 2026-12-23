import { useEffect, useState } from 'react';
import { Send, Bell } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminNotifications() {
  const { addToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ customerId: 'all', title: '', message: '', type: 'info' });
  const [sending, setSending] = useState(false);

  const loadData = async () => {
    try {
      const [cRes, nRes] = await Promise.all([api.get('/customers'), api.get('/notifications')]);
      setCustomers(cRes.data.customers || []);
      setNotifications(nRes.data.notifications || []);
    } catch {
      addToast('Failed to load notifications', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await api.post('/notifications', form);
      addToast(res.data.message || 'Notification sent');
      setForm({ customerId: 'all', title: '', message: '', type: 'info' });
      await loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send notification', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={handleSend} className="card-saas p-6 h-fit space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#1769FF] flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#102A56]">Send Notification</h2>
            <p className="text-xs text-slate-500">Alert individual or all customers</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Recipient</label>
          <select
            value={form.customerId}
            onChange={(e) => setForm({ ...form, customerId: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          >
            <option value="all">All Customers (Broadcast)</option>
            {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.customerName} ({c.email})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Category</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          >
            <option value="info">General Info</option>
            <option value="reminder">Payment / Plan Reminder</option>
            <option value="bill">Billing Alert</option>
            <option value="subscription">Subscription Update</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Title</label>
          <input
            type="text"
            required
            placeholder="e.g. Plan Expiry Reminder"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">Message</label>
          <textarea
            rows={3}
            required
            placeholder="Write notification message..."
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={sending}
          className="w-full py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#0F56D9] text-white text-sm font-semibold flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          {sending ? 'Sending...' : 'Dispatch Notification'}
        </button>
      </form>

      <div className="lg:col-span-2 card-saas p-6">
        <h3 className="text-base font-bold text-[#102A56] mb-4">Recent Sent Notifications</h3>
        <div className="space-y-3 max-h-[600px] overflow-y-auto">
          {notifications.map((n) => (
            <div key={n._id} className="p-3.5 rounded-xl border border-slate-100 bg-[#F4F7FC]/40">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#102A56]">{n.title || 'Notification'}</span>
                <span className="text-slate-400">{new Date(n.notificationDate).toLocaleString()}</span>
              </div>
              <p className="text-sm text-slate-700 mt-1">{n.message}</p>
              <p className="text-xs text-slate-500 mt-1">
                To: <strong>{n.customerId?.customerName || 'Customer'}</strong> •{' '}
                {n.isRead ? 'Read' : 'Unread'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
