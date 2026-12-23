import { useEffect, useState } from 'react';
import { MessageSquareWarning, X } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

export default function AdminComplaints() {
  const { addToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('In Progress');
  const [adminResponse, setAdminResponse] = useState('');
  const [saving, setSaving] = useState(false);

  const loadComplaints = async () => {
    try {
      const res = await api.get('/complaints');
      setComplaints(res.data.complaints || []);
    } catch {
      addToast('Failed to load complaints', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const openModal = (c) => {
    setSelected(c);
    setStatus(c.status);
    setAdminResponse(c.adminResponse || '');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      await api.put(`/complaints/${selected._id}`, { status, adminResponse });
      addToast('Complaint updated & customer notified');
      setSelected(null);
      await loadComplaints();
    } catch {
      addToast('Failed to update complaint', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const filtered =
    filter === 'All' ? complaints : complaints.filter((c) => c.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit">
        {['All', 'Pending', 'In Progress', 'Resolved', 'Rejected'].map((st) => (
          <button
            key={st}
            onClick={() => setFilter(st)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              filter === st ? 'bg-[#102A56] text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="card-saas p-6">
        {filtered.length === 0 ? (
          <EmptyState icon={MessageSquareWarning} title="No complaints found" />
        ) : (
          <div className="space-y-4">
            {filtered.map((c) => (
              <div
                key={c._id}
                className="p-4 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      #{c._id.slice(-6).toUpperCase()}
                    </span>
                    <span className="text-sm font-bold text-[#102A56]">{c.complaintCategory}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    From: <strong>{c.customerId?.customerName}</strong> ({c.customerId?.phoneNumber}) •{' '}
                    {new Date(c.complaintDate).toLocaleString()}
                  </p>
                  <p className="text-sm text-slate-700 mt-2">{c.description}</p>
                  {c.adminResponse && (
                    <p className="text-xs text-[#1769FF] mt-2">
                      <strong>Response:</strong> {c.adminResponse}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => openModal(c)}
                  className="px-4 py-2 rounded-xl bg-[#102A56] text-white text-xs font-semibold shrink-0 self-start md:self-center hover:bg-[#1B3B73]"
                >
                  Update Status
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form onSubmit={handleUpdate} className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#102A56]">Update Complaint</h3>
              <button type="button" onClick={() => setSelected(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Admin Response</label>
              <textarea
                rows={3}
                value={adminResponse}
                onChange={(e) => setAdminResponse(e.target.value)}
                placeholder="Write a resolution note for the customer..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#1769FF] text-white text-sm font-semibold"
              >
                {saving ? 'Updating...' : 'Save Update'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
