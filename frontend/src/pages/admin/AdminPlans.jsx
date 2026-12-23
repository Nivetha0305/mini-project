import { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';

const emptyPlan = {
  planName: '',
  planType: 'Prepaid',
  monthlyRent: '',
  yearlyRent: '',
  dataLimit: '',
  dataLimitGB: 30,
  callLimit: 'Unlimited',
  smsLimit: 100,
  description: '',
  status: 'Active',
};

export default function AdminPlans() {
  const { addToast } = useToast();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyPlan);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadPlans = async () => {
    try {
      const res = await api.get('/plans');
      setPlans(res.data.plans || []);
    } catch {
      addToast('Failed to load plans', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyPlan);
    setModalOpen(true);
  };

  const openEdit = (plan) => {
    setEditingId(plan._id);
    setForm({
      planName: plan.planName,
      planType: plan.planType,
      monthlyRent: plan.monthlyRent,
      yearlyRent: plan.yearlyRent,
      dataLimit: plan.dataLimit,
      dataLimitGB: plan.dataLimitGB || 30,
      callLimit: plan.callLimit,
      smsLimit: plan.smsLimit,
      description: plan.description || '',
      status: plan.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/plans/${editingId}`, form);
        addToast('Plan updated successfully');
      } else {
        await api.post('/plans', form);
        addToast('Plan created successfully');
      }
      setModalOpen(false);
      await loadPlans();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save plan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setSubmitting(true);
    try {
      await api.delete(`/plans/${deleteId}`);
      addToast('Plan deleted');
      setDeleteId(null);
      await loadPlans();
    } catch {
      addToast('Failed to delete plan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Plan management</p>
        <h2 className="page-heading mt-1">Mobile plans catalog</h2>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#102A56]">Mobile Plans Catalog</h2>
          <p className="text-xs text-slate-500">Create, edit, or deactivate prepaid & postpaid plans</p>
        </div>
        <button
          onClick={openCreate}
          className="px-4 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#0F56D9] text-white text-xs font-semibold flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Mobile Plan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {plans.map((p) => (
          <div key={p._id} className="card-saas p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <StatusBadge status={p.planType} />
                <StatusBadge status={p.status} />
              </div>
              <h3 className="text-lg font-extrabold text-[#102A56] mt-3">{p.planName}</h3>
              <p className="text-2xl font-extrabold text-[#1769FF] mt-1">
                ₹{p.monthlyRent}
                <span className="text-xs font-normal text-slate-500">/mo • ₹{p.yearlyRent}/yr</span>
              </p>
              <p className="text-xs text-slate-500 mt-2">{p.description}</p>
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-700 space-y-1">
                <p><strong>Data:</strong> {p.dataLimit} ({p.dataLimitGB} GB/mo)</p>
                <p><strong>Calls:</strong> {p.callLimit}</p>
                <p><strong>SMS:</strong> {p.smsLimit}</p>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2">
              <button
                onClick={() => openEdit(p)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#102A56] hover:bg-slate-50 flex items-center justify-center gap-1.5"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                onClick={() => setDeleteId(p._id)}
                className="px-3 py-2 rounded-xl border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#102A56]">
                {editingId ? 'Edit Mobile Plan' : 'Create Mobile Plan'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Plan Name</label>
                <input
                  type="text"
                  required
                  value={form.planName}
                  onChange={(e) => setForm({ ...form, planName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Plan Type</label>
                <select
                  value={form.planType}
                  onChange={(e) => setForm({ ...form, planType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="Prepaid">Prepaid</option>
                  <option value="Postpaid">Postpaid</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Monthly Rent (₹)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.monthlyRent}
                  onChange={(e) => setForm({ ...form, monthlyRent: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Yearly Rent (₹)</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.yearlyRent}
                  onChange={(e) => setForm({ ...form, yearlyRent: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Data Limit Label</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 2 GB/day"
                  value={form.dataLimit}
                  onChange={(e) => setForm({ ...form, dataLimit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Monthly Data (GB)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.dataLimitGB}
                  onChange={(e) => setForm({ ...form, dataLimitGB: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Call Limit</label>
                <input
                  type="text"
                  required
                  placeholder="Unlimited"
                  value={form.callLimit}
                  onChange={(e) => setForm({ ...form, callLimit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">SMS Limit</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.smsLimit}
                  onChange={(e) => setForm({ ...form, smsLimit: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
              >
                {submitting ? 'Saving...' : editingId ? 'Update Plan' : 'Create Plan'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteId)}
        title="Delete Plan"
        message="Are you sure you want to delete this mobile plan?"
        confirmText="Delete"
        confirmVariant="danger"
        loading={submitting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
