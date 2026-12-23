import { useState } from 'react';
import { UserCircle, Save } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function CustomerProfile() {
  const { user, updateUser } = useAuth();
  const { addToast } = useToast();
  const [form, setForm] = useState({
    customerName: user?.customerName || '',
    phoneNumber: user?.phoneNumber || '',
    address: user?.address || '',
    password: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        customerName: form.customerName,
        phoneNumber: form.phoneNumber,
        address: form.address,
      };
      if (form.password.trim()) payload.password = form.password.trim();

      const res = await api.put('/customers/profile', payload);
      updateUser(res.data.customer);
      setForm((prev) => ({ ...prev, password: '' }));
      addToast('Profile updated successfully');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <p className="page-kicker">Personal account</p>
        <h2 className="page-heading mt-1">Profile & security</h2>
      </div>
      <div className="card-saas p-6 sm:p-8">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#050708] to-[#1769FF] text-white flex items-center justify-center text-2xl font-extrabold shadow-md ring-4 ring-emerald-50">
            {user?.customerName?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#102A56]">{user?.customerName}</h2>
            <p className="text-sm text-slate-500">{user?.email}</p>
            <span className="inline-flex items-center gap-1 mt-1 text-xs font-semibold text-[#1769FF]">
              <UserCircle className="w-3.5 h-3.5" /> Verified Customer Account
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="form-label">
                Full Name
              </label>
              <input
                type="text"
                required
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="app-input"
              />
            </div>
            <div>
              <label className="form-label">
                Phone Number
              </label>
              <input
                type="text"
                required
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                className="app-input"
              />
            </div>
          </div>

          <div>
            <label className="form-label">
              Email (Read-Only)
            </label>
            <input
              type="email"
              disabled
              value={user?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500"
            />
          </div>

          <div>
            <label className="form-label">
              Address
            </label>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="app-input"
            />
          </div>

          <div>
            <label className="form-label">
              New Password (leave blank to keep current)
            </label>
            <input
              type="password"
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="app-input"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#0F56D9] text-white text-sm font-semibold inline-flex items-center gap-2 transition disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
