import { useEffect, useState } from 'react';
import { Activity, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

export default function AdminSubscriptions() {
  const { addToast } = useToast();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [usageSub, setUsageSub] = useState(null);
  const [usageForm, setUsageForm] = useState({ dataUsed: '1.5', callMinutes: '40', smsUsed: '10' });
  const [saving, setSaving] = useState(false);

  const loadSubscriptions = async () => {
    try {
      const res = await api.get('/subscriptions');
      setSubscriptions(res.data.subscriptions || []);
    } catch {
      addToast('Failed to load subscriptions', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/subscriptions/${id}/status`, { status });
      addToast(`Subscription marked as ${status}`);
      await loadSubscriptions();
    } catch (err) {
      addToast(err.response?.data?.message || 'Status update failed', 'error');
    }
  };

  const handleAddUsage = async (e) => {
    e.preventDefault();
    if (!usageSub) return;
    setSaving(true);
    try {
      await api.post('/usage', {
        subscriptionId: usageSub._id,
        dataUsed: Number(usageForm.dataUsed),
        callMinutes: Number(usageForm.callMinutes),
        smsUsed: Number(usageForm.smsUsed),
      });
      addToast('Demonstration usage record added');
      setUsageSub(null);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add usage', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const filtered =
    statusFilter === 'All'
      ? subscriptions
      : subscriptions.filter((s) => s.status === statusFilter);

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Subscription operations</p>
        <h2 className="page-heading mt-1">Customer subscriptions</h2>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200">
          {['All', 'Active', 'Suspended', 'Cancelled', 'Expired'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                statusFilter === st ? 'bg-[#102A56] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="card-saas p-6 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
            <tr>
              <th className="py-3 pr-4">Customer</th>
              <th className="py-3 pr-4">Plan</th>
              <th className="py-3 pr-4">Period</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((s) => (
              <tr key={s._id} className="hover:bg-slate-50/70">
                <td className="py-3.5 pr-4">
                  <p className="font-semibold text-[#102A56]">{s.customerId?.customerName}</p>
                  <p className="text-xs text-slate-500">{s.customerId?.phoneNumber}</p>
                </td>
                <td className="py-3.5 pr-4">
                  <p className="font-semibold text-[#102A56]">{s.planId?.planName}</p>
                  <p className="text-xs text-slate-500">{s.planId?.planType} • {s.billingCycle}</p>
                </td>
                <td className="py-3.5 pr-4 text-xs text-slate-500">
                  {new Date(s.startDate).toLocaleDateString()} → {new Date(s.endDate).toLocaleDateString()}
                </td>
                <td className="py-3.5 pr-4">
                  <StatusBadge status={s.status} />
                </td>
                <td className="py-3.5 text-right space-x-1.5 whitespace-nowrap">
                  {s.status !== 'Active' && (
                    <button
                      onClick={() => updateStatus(s._id, 'Active')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold hover:bg-emerald-100"
                    >
                      Activate
                    </button>
                  )}
                  {s.status === 'Active' && (
                    <button
                      onClick={() => updateStatus(s._id, 'Suspended')}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-semibold hover:bg-amber-100"
                    >
                      Suspend
                    </button>
                  )}
                  {s.status !== 'Cancelled' && (
                    <button
                      onClick={() => updateStatus(s._id, 'Cancelled')}
                      className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 text-xs font-semibold hover:bg-red-100"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    onClick={() => setUsageSub(s)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#1769FF] text-xs font-semibold hover:bg-blue-100"
                    title="Record Usage"
                  >
                    <Activity className="w-3.5 h-3.5" /> +Usage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Usage Modal */}
      {usageSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleAddUsage} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#102A56]">Record Usage Data</h3>
              <button type="button" onClick={() => setUsageSub(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Customer: <strong>{usageSub.customerId?.customerName}</strong> ({usageSub.planId?.planName})
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Data Used (GB)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                required
                value={usageForm.dataUsed}
                onChange={(e) => setUsageForm({ ...usageForm, dataUsed: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Call Minutes</label>
              <input
                type="number"
                min="0"
                required
                value={usageForm.callMinutes}
                onChange={(e) => setUsageForm({ ...usageForm, callMinutes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">SMS Used</label>
              <input
                type="number"
                min="0"
                required
                value={usageForm.smsUsed}
                onChange={(e) => setUsageForm({ ...usageForm, smsUsed: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUsageSub(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
              >
                {saving ? 'Saving...' : 'Save Usage'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
