import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Radio, Mail, Lock, ShieldCheck, User, ArrowRight, Wifi } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function LoginPage() {
  const [portalRole, setPortalRole] = useState('customer');
  const [email, setEmail] = useState('customer@gmail.com');
  const [password, setPassword] = useState('1234');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleRoleChange = (role) => {
    setPortalRole(role);
    if (role === 'admin') {
      setEmail('Admin@telecompro.com');
      setPassword('123456');
    } else {
      setEmail('customer@gmail.com');
      setPassword('1234');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password, portalRole);
      addToast(`Welcome back, ${user.customerName}!`);
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/customer/dashboard');
    } catch (err) {
      addToast(err.response?.data?.message || 'Login failed. Please check credentials.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen min-h-dvh flex bg-[#F4F7FC]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#050708] via-[#0B0F14] to-[#1769FF] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-white/5 blur-2xl" />
        <div className="absolute -left-16 bottom-10 w-72 h-72 rounded-full bg-sky-400/10 blur-2xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center border border-white/20">
            <Radio className="w-6 h-6 text-sky-300" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              Telecom<span className="text-sky-300">Pro</span>
            </h1>
            <p className="text-xs text-blue-200 tracking-wider uppercase">5G Enterprise Platform</p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-300/20 text-xs font-semibold text-emerald-200 mb-6">
            <Wifi className="w-3.5 h-3.5" />
            Next-Gen Telecom Operations & Self-Care
          </div>
          <h2 className="text-4xl xl:text-[46px] font-extrabold leading-[1.12] tracking-tight">
            Manage 5G Plans, Usage & Billing in One Place.
          </h2>
          <p className="mt-4 text-blue-100/85 text-base leading-relaxed">
            Real-time plan comparisons, instant bill payments, downloadable PDF invoices, and proactive network support.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-4 pt-8 border-t border-white/15">
          <div>
            <p className="text-2xl font-bold">99.9%</p>
            <p className="text-xs text-blue-200">5G Network Uptime</p>
          </div>
          <div>
            <p className="text-2xl font-bold">Instant</p>
            <p className="text-xs text-blue-200">Plan Activation</p>
          </div>
          <div>
            <p className="text-2xl font-bold">24/7</p>
            <p className="text-xs text-blue-200">Ticket Resolution</p>
          </div>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10 bg-[radial-gradient(circle_at_top_right,_rgba(23,105,255,0.06),transparent_38%)]">
        <div className="w-full max-w-md bg-white rounded-[28px] shadow-[0_24px_70px_-28px_rgba(15,23,42,0.32)] border border-slate-200/70 p-7 sm:p-8 app-page-enter">
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#102A56] flex items-center justify-center">
              <Radio className="w-5 h-5 text-sky-400" />
            </div>
            <span className="text-xl font-extrabold text-[#102A56]">
              Telecom<span className="text-[#1769FF]">Pro</span>
            </span>
          </div>

          <h2 className="text-2xl font-bold text-[#102A56]">Sign in to your account</h2>
          <p className="text-sm text-slate-500 mt-1">Select your portal and enter your credentials</p>

          {/* Role Toggle */}
          <div className="mt-6 grid grid-cols-2 gap-2 p-1.5 bg-[#F4F7FC] rounded-2xl">
            <button
              type="button"
              onClick={() => handleRoleChange('customer')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition ${
                portalRole === 'customer'
                  ? 'bg-white text-[#102A56] shadow-sm'
                  : 'text-slate-500 hover:text-[#102A56]'
              }`}
            >
              <User className="w-4 h-4" />
              Customer
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition ${
                portalRole === 'admin'
                  ? 'bg-[#102A56] text-white shadow-sm'
                  : 'text-slate-500 hover:text-[#102A56]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769FF]/20 focus:border-[#1769FF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769FF]/20 focus:border-[#1769FF]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#102A56] to-[#1769FF] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 transition shadow-md shadow-blue-500/20 disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : `Sign In as ${portalRole === 'admin' ? 'Admin' : 'Customer'}`}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            New to TelecomPro?{' '}
            <Link to="/register" className="font-semibold text-[#1769FF] hover:underline">
              Create customer account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
