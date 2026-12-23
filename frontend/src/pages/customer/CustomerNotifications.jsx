import { useEffect, useState } from 'react';
import { Bell, CheckCheck, Receipt, CreditCard, Smartphone, MessageSquareWarning, Info } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function CustomerNotifications() {
  const { addToast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications/my');
      setNotifications(res.data.notifications || []);
      setUnreadCount(res.data.unreadCount || 0);
    } catch {
      addToast('Failed to load notifications', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const markRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      addToast('Could not mark notification as read', 'error');
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      addToast('All notifications marked as read');
    } catch {
      addToast('Failed to mark all as read', 'error');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'bill':
        return <Receipt className="w-5 h-5 text-amber-600" />;
      case 'payment':
        return <CreditCard className="w-5 h-5 text-emerald-600" />;
      case 'subscription':
        return <Smartphone className="w-5 h-5 text-[#1769FF]" />;
      case 'complaint':
        return <MessageSquareWarning className="w-5 h-5 text-indigo-600" />;
      default:
        return <Info className="w-5 h-5 text-sky-600" />;
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-5">
      <div>
        <p className="page-kicker">Inbox</p>
        <h2 className="page-heading mt-1">Notifications</h2>
      </div>
      <div className="card-saas p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-lg font-bold text-[#102A56]">
            Notifications ({unreadCount} unread)
          </h2>
          <p className="text-xs text-slate-500">Billing alerts, subscription updates & support replies</p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F4F7FC] hover:bg-blue-50 text-[#1769FF] text-xs font-semibold transition"
          >
            <CheckCheck className="w-4 h-4" />
            Mark All as Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState icon={Bell} title="All caught up!" description="You have no notifications." />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`p-4 rounded-2xl border flex items-start justify-between gap-4 transition ${
                n.isRead ? 'bg-white border-slate-100' : 'bg-blue-50/40 border-blue-200'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 shadow-xs flex items-center justify-center shrink-0">
                  {getIcon(n.type)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-[#102A56]">{n.title || 'Notification'}</h4>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#1769FF]" title="Unread" />
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5">{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1.5">
                    {new Date(n.notificationDate).toLocaleString()}
                  </p>
                </div>
              </div>
              {!n.isRead && (
                <button
                  onClick={() => markRead(n._id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold text-[#1769FF] hover:bg-blue-100/60 shrink-0 transition"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
}
