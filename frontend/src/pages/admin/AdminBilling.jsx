import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

export default function AdminBilling() {
  const { addToast } = useToast();
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showGen, setShowGen] = useState(false);
  const [form, setForm] = useState({ subscriptionId: '', additionalCharges: 0 });
  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    try {
      const [bRes, pRes, sRes] = await Promise.all([
        api.get('/bills'),
        api.get('/payments'),
        api.get('/subscriptions?status=Active'),
      ]);
      setBills(bRes.data.bills || []);
      setPayments(pRes.data.payments || []);
      setSubscriptions(sRes.data.subscriptions || []);
      if (sRes.data.subscriptions?.length > 0 && !form.subscriptionId) {
        setForm((prev) => ({ ...prev, subscriptionId: sRes.data.subscriptions[0]._id }));
      }
    } catch {
      addToast('Failed to load billing data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/bills', form);
      addToast('Monthly bill generated & customer notified');
      setShowGen(false);
      await loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Bill generation failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (billId, paymentStatus) => {
    try {
      await api.put(`/bills/${billId}/status`, { paymentStatus });
      addToast(`Bill marked as ${paymentStatus}`);
      await loadAll();
    } catch {
      addToast('Failed to update bill status', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#102A56]">Billing & Transactions</h2>
          <p className="text-xs text-slate-500">Generate monthly invoices and monitor payment settlements</p>
        </div>
        <button
          onClick={() => setShowGen(true)}
          className="px-4 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#0F56D9] text-white text-xs font-semibold flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Generate Bill
        </button>
      </div>

      {/* Bills Table */}
      <div className="card-saas p-6 overflow-x-auto">
        <h3 className="text-base font-bold text-[#102A56] mb-4">Customer Bills</h3>
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
            <tr>
              <th className="py-3 pr-4">Bill ID</th>
              <th className="py-3 pr-4">Customer</th>
              <th className="py-3 pr-4">Due Date</th>
              <th className="py-3 pr-4">Amount</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 text-right">Update Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bills.map((b) => (
              <tr key={b._id}>
                <td className="py-3 pr-4 font-semibold text-[#102A56]">
                  {b.billNumber || b._id.slice(-8)}
                </td>
                <td className="py-3 pr-4">
                  <p className="font-medium">{b.customerId?.customerName}</p>
                  <p className="text-xs text-slate-400">{b.subscriptionId?.planId?.planName}</p>
                </td>
                <td className="py-3 pr-4 text-slate-500">{new Date(b.dueDate).toLocaleDateString()}</td>
                <td className="py-3 pr-4 font-bold">₹{b.amount}</td>
                <td className="py-3 pr-4"><StatusBadge status={b.paymentStatus} /></td>
                <td className="py-3 text-right">
                  <select
                    value={b.paymentStatus}
                    onChange={(e) => handleStatusChange(b._id, e.target.value)}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Overdue">Overdue</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Payments Table */}
      <div className="card-saas p-6 overflow-x-auto">
        <h3 className="text-base font-bold text-[#102A56] mb-4">Payment Transactions</h3>
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
            <tr>
              <th className="py-3 pr-4">Transaction ID</th>
              <th className="py-3 pr-4">Customer</th>
              <th className="py-3 pr-4">Method</th>
              <th className="py-3 pr-4">Date</th>
              <th className="py-3 pr-4">Amount</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#102A56]">{p.transactionId}</td>
                <td className="py-3 pr-4">{p.customerId?.customerName}</td>
                <td className="py-3 pr-4">{p.paymentMethod}</td>
                <td className="py-3 pr-4 text-slate-500">{new Date(p.paymentDate).toLocaleDateString()}</td>
                <td className="py-3 pr-4 font-bold text-emerald-600">₹{p.amountPaid}</td>
                <td className="py-3"><StatusBadge status={p.paymentStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Generate Bill Modal */}
      {showGen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleGenerate} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#102A56]">Generate Monthly Bill</h3>
              <button type="button" onClick={() => setShowGen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Active Subscription</label>
              <select
                required
                value={form.subscriptionId}
                onChange={(e) => setForm({ ...form, subscriptionId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              >
                {subscriptions.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.customerId?.customerName} — {s.planId?.planName} (₹{s.planId?.monthlyRent})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">
                Additional Charges (₹)
              </label>
              <input
                type="number"
                min={0}
                value={form.additionalCharges}
                onChange={(e) => setForm({ ...form, additionalCharges: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowGen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
              >
                {saving ? 'Generating...' : 'Generate Bill'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
