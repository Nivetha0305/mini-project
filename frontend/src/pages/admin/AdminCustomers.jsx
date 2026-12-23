import { useEffect, useState } from 'react';
import { Search, UserPlus, Eye, Trash2, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';

export default function AdminCustomers() {
  const { addToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ customerName: '', phoneNumber: '', email: '', password: '', address: '' });
  const [detailData, setDetailData] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadCustomers = async (q = '') => {
    try {
      const res = await api.get(`/customers${q ? `?search=${encodeURIComponent(q)}` : ''}`);
      setCustomers(res.data.customers || []);
    } catch {
      addToast('Failed to load customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadCustomers(search);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/customers', form);
      addToast('Customer created successfully');
      setShowCreate(false);
      setForm({ customerName: '', phoneNumber: '', email: '', password: '', address: '' });
      await loadCustomers(search);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create customer', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const viewDetails = async (id) => {
    try {
      const res = await api.get(`/customers/${id}`);
      setDetailData(res.data);
    } catch {
      addToast('Could not fetch customer details', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setSubmitting(true);
    try {
      await api.delete(`/customers/${deleteId}`);
      addToast('Customer deleted');
      setDeleteId(null);
      await loadCustomers(search);
    } catch (err) {
      addToast(err.response?.data?.message || 'Delete failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or phone..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#1769FF]"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#102A56] text-white text-xs font-semibold"
          >
            Search
          </button>
        </form>

        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#0F56D9] text-white text-xs font-semibold flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      <div className="card-saas p-6 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
            <tr>
              <th className="py-3 pr-4">Customer</th>
              <th className="py-3 pr-4">Phone</th>
              <th className="py-3 pr-4">Active Plan</th>
              <th className="py-3 pr-4">Joined</th>
              <th className="py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((c) => (
              <tr key={c._id} className="hover:bg-slate-50/70">
                <td className="py-3.5 pr-4">
                  <p className="font-semibold text-[#102A56]">{c.customerName}</p>
                  <p className="text-xs text-slate-500">{c.email}</p>
                </td>
                <td className="py-3.5 pr-4 text-slate-600">{c.phoneNumber}</td>
                <td className="py-3.5 pr-4">
                  {c.activeSubscription ? (
                    <StatusBadge status={c.activeSubscription.planId?.planName || 'Active'} />
                  ) : (
                    <span className="text-xs text-slate-400">None</span>
                  )}
                </td>
                <td className="py-3.5 pr-4 text-slate-500">
                  {new Date(c.createdAt).toLocaleDateString()}
                </td>
                <td className="py-3.5 text-right space-x-2">
                  <button
                    onClick={() => viewDetails(c._id)}
                    className="p-2 rounded-lg text-[#1769FF] hover:bg-blue-50"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteId(c._id)}
                    className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                    title="Delete Customer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Customer Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleCreate} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#102A56]">Add New Customer</h3>
              <button type="button" onClick={() => setShowCreate(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Full Name"
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Phone Number"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6 chars)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="text"
              placeholder="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
              >
                {submitting ? 'Saving...' : 'Create Customer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Customer Detail Modal */}
      {detailData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[85vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#102A56]">{detailData.customer.customerName}</h3>
                <p className="text-xs text-slate-500">
                  {detailData.customer.email} • {detailData.customer.phoneNumber}
                </p>
              </div>
              <button onClick={() => setDetailData(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-slate-600 bg-[#F4F7FC] p-3 rounded-xl">
              <strong>Address:</strong> {detailData.customer.address || 'Not provided'}
            </p>
            <div>
              <h4 className="text-sm font-bold text-[#102A56] mb-2">Subscriptions</h4>
              {detailData.subscriptions.map((s) => (
                <div key={s._id} className="flex items-center justify-between py-2 border-b border-slate-100 text-xs">
                  <span className="font-semibold">{s.planId?.planName} ({s.billingCycle})</span>
                  <StatusBadge status={s.status} />
                </div>
              ))}
              {detailData.subscriptions.length === 0 && <p className="text-xs text-slate-400">No subscriptions</p>}
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#102A56] mb-2">Recent Bills</h4>
              {detailData.bills.map((b) => (
                <div key={b._id} className="flex items-center justify-between py-2 border-b border-slate-100 text-xs">
                  <span>{b.billNumber || b._id.slice(-6)} — ₹{b.amount}</span>
                  <StatusBadge status={b.paymentStatus} />
                </div>
              ))}
              {detailData.bills.length === 0 && <p className="text-xs text-slate-400">No bills</p>}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Customer"
        message="Are you sure you want to delete this customer account? This action cannot be undone."
        confirmText="Delete"
        confirmVariant="danger"
        loading={submitting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
