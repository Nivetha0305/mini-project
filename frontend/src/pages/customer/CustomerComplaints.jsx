import { useEffect, useState } from 'react';
import { MessageSquareWarning, Send } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const CATEGORIES = [
  'Network Problem',
  'Billing Issue',
  'Internet Speed',
  'SIM Card Issue',
  'Other',
];

export default function CustomerComplaints() {
  const { addToast } = useToast();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('Network Problem');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadComplaints = async () => {
    try {
      const res = await api.get('/complaints/my');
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/complaints', { complaintCategory: category, description });
      addToast('Complaint submitted! Our support team will review it shortly.');
      setDescription('');
      await loadComplaints();
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit complaint', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Submit Form */}
      <form onSubmit={handleSubmit} className="card-saas p-6 h-fit space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <MessageSquareWarning className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#102A56]">Raise a Complaint</h2>
            <p className="text-xs text-slate-500">24/7 TelecomPro Support Desk</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
            Complaint Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769FF]/20 focus:border-[#1769FF]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-slate-500 mb-1.5">
            Description
          </label>
          <textarea
            rows={4}
            required
            minLength={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue you are facing in detail..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769FF]/20 focus:border-[#1769FF]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#0F56D9] text-white text-sm font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          {submitting ? 'Submitting...' : 'Submit Complaint'}
        </button>
      </form>

      {/* Track Complaints */}
      <div className="lg:col-span-2 card-saas p-6">
        <h2 className="text-base font-bold text-[#102A56] mb-4">My Support Tickets</h2>
        {complaints.length === 0 ? (
          <EmptyState
            icon={MessageSquareWarning}
            title="No complaints submitted"
            description="You have not raised any support tickets yet."
          />
        ) : (
          <div className="space-y-4">
            {complaints.map((c) => (
              <div key={c._id} className="p-4 rounded-2xl border border-slate-200/80 bg-[#F4F7FC]/40">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-slate-500">
                      #{c._id.slice(-6).toUpperCase()}
                    </span>
                    <span className="text-sm font-bold text-[#102A56]">{c.complaintCategory}</span>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <p className="mt-2 text-sm text-slate-700">{c.description}</p>
                <p className="mt-2 text-xs text-slate-400">
                  Submitted on {new Date(c.complaintDate).toLocaleString()}
                </p>
                {c.adminResponse && (
                  <div className="mt-3 p-3 rounded-xl bg-white border border-blue-100 text-xs text-slate-700">
                    <span className="font-bold text-[#1769FF]">Admin Response: </span>
                    {c.adminResponse}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
