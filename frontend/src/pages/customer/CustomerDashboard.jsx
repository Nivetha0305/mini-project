import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wifi,
  PhoneCall,
  MessageSquare,
  Receipt,
  ArrowUpRight,
  Zap,
  Shield,
  PlusCircle,
  CreditCard,
  Activity,
  HelpCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    subscriptions: [],
    usage: null,
    bills: [],
    plans: [],
    notifications: [],
  });

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [subsRes, usageRes, billsRes, plansRes, notifRes] = await Promise.all([
          api.get('/subscriptions/my'),
          api.get('/usage/my'),
          api.get('/bills/my'),
          api.get('/plans?status=Active'),
          api.get('/notifications/my'),
        ]);
        setData({
          subscriptions: subsRes.data.subscriptions || [],
          usage: usageRes.data,
          bills: billsRes.data.bills || [],
          plans: plansRes.data.plans || [],
          notifications: notifRes.data.notifications || [],
        });
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  if (loading) return <LoadingSpinner />;

  const activeSub = data.subscriptions.find((s) => s.status === 'Active');
  const usageSummary = data.usage?.summary || {};
  const dataPercent = usageSummary.dataLimitGB
    ? Math.min(100, Math.round((usageSummary.dataUsed / usageSummary.dataLimitGB) * 100))
    : 0;

  const callRemaining =
    usageSummary.callMinutesLimit === -1
      ? 'Unlimited'
      : Math.max(0, (usageSummary.callMinutesLimit || 0) - (usageSummary.callMinutesUsed || 0));

  const smsRemaining = Math.max(0, (usageSummary.smsLimit || 0) - (usageSummary.smsUsed || 0));
  const pendingBill = data.bills.find((b) => b.paymentStatus !== 'Paid') || data.bills[0];

  const chartData = (data.usage?.records || []).map((r) => ({
    date: new Date(r.usageDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    dataGB: r.dataUsed,
    minutes: r.callMinutes,
  }));

  return (
    <div className="space-y-6">
      <div className="hidden flex-col gap-2 sm:flex sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1769FF]">Your account</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#102A56]">Service overview</h2>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Connected
        </div>
      </div>

      {/* Welcome Banner with 5G Network Illustration */}
      <div className="hidden md:block rounded-3xl bg-gradient-to-r from-[#050708] via-[#0B0F14] to-[#1769FF] text-white p-6 lg:p-8 shadow-card relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/15 border border-emerald-300/20 text-emerald-200 text-xs font-semibold mb-3">
              <Zap className="w-3.5 h-3.5" />
              5G Ultra-Wideband Connected
            </span>
            <h2 className="text-2xl lg:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.customerName}!
            </h2>
            <p className="text-blue-100/90 text-sm mt-2 leading-relaxed">
              {activeSub
                ? `Your ${activeSub.planId?.planName} (${activeSub.planId?.planType}) is active until ${new Date(
                    activeSub.endDate
                  ).toLocaleDateString()}.`
                : 'You do not have an active mobile plan yet. Explore our 5G plans below to get started.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                onClick={() => navigate('/customer/plans')}
                className="px-4 py-2.5 rounded-xl bg-white text-[#102A56] font-semibold text-sm hover:bg-blue-50 transition flex items-center gap-2 shadow-sm"
              >
                <PlusCircle className="w-4 h-4 text-[#1769FF]" />
                {activeSub ? 'Upgrade / Compare Plans' : 'Browse 5G Plans'}
              </button>
              {pendingBill && pendingBill.paymentStatus !== 'Paid' && (
                <button
                  onClick={() => navigate('/customer/billing')}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm transition flex items-center gap-2 shadow-sm"
                >
                  <CreditCard className="w-4 h-4" />
                  Pay ₹{pendingBill.amount} Due
                </button>
              )}
            </div>
          </div>

          {/* 5G Network SVG Illustration */}
          <div className="hidden md:flex items-center justify-center shrink-0">
            <svg width="210" height="140" viewBox="0 0 210 140" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="135" cy="70" r="62" stroke="rgba(255,255,255,0.12)" strokeWidth="2" strokeDasharray="6 6" />
              <circle cx="135" cy="70" r="42" stroke="rgba(125,211,252,0.35)" strokeWidth="2" />
              <circle cx="135" cy="70" r="24" fill="rgba(255,255,255,0.14)" />
              <path d="M135 54V86M123 70H147" stroke="#7DD3FC" strokeWidth="2.5" strokeLinecap="round" />
              <text x="135" y="75" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="Inter, sans-serif">
                5G
              </text>
              <circle cx="78" cy="36" r="6" fill="#38BDF8" />
              <circle cx="188" cy="40" r="5" fill="#34D399" />
              <circle cx="180" cy="112" r="7" fill="#60A5FA" />
              <path d="M84 39L114 57M183 43L154 58M174 108L152 84" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>

      {/* 4 Key Metric Cards */}
      <div className="scrollbar-hide -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 md:grid-cols-2 xl:grid-cols-4 lg:gap-5">
        {/* Data Usage */}
        <div className="card-saas-hover min-w-[260px] snap-start p-5 sm:min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Data Usage</span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1769FF] flex items-center justify-center">
              <Wifi className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#102A56]">{usageSummary.dataUsed || 0} GB</span>
            <span className="text-xs text-slate-500">/ {usageSummary.dataLimitGB || 0} GB</span>
          </div>
          <div className="mt-3 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#1769FF] to-sky-400 rounded-full transition-all"
              style={{ width: `${dataPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">{dataPercent}% of monthly allowance used</p>
        </div>

        {/* Remaining Call Minutes */}
        <div className="card-saas-hover min-w-[260px] snap-start p-5 sm:min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Call Minutes</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <PhoneCall className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#102A56]">{callRemaining}</span>
            {callRemaining !== 'Unlimited' && <span className="text-xs text-slate-500">mins left</span>}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Used: <span className="font-semibold text-slate-700">{usageSummary.callMinutesUsed || 0} mins</span>
          </p>
          <p className="mt-1 text-xs text-emerald-600 font-medium">HD VoLTE & 5G Voice</p>
        </div>

        {/* SMS Usage */}
        <div className="card-saas-hover min-w-[260px] snap-start p-5 sm:min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">SMS Allowance</span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#102A56]">{usageSummary.smsUsed || 0}</span>
            <span className="text-xs text-slate-500">/ {usageSummary.smsLimit || 0} SMS</span>
          </div>
          <div className="mt-3 w-full h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full"
              style={{
                width: `${
                  usageSummary.smsLimit
                    ? Math.min(100, Math.round((usageSummary.smsUsed / usageSummary.smsLimit) * 100))
                    : 0
                }%`,
              }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">{smsRemaining} SMS remaining</p>
        </div>

        {/* Current Bill */}
        <div className="card-saas-hover min-w-[260px] snap-start p-5 sm:min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Current Bill</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-2xl font-extrabold text-[#102A56]">
              ₹{pendingBill ? pendingBill.amount : 0}
            </span>
            {pendingBill && <StatusBadge status={pendingBill.paymentStatus} />}
          </div>
          <p className="mt-3 text-xs text-slate-500">
            {pendingBill
              ? `Due: ${new Date(pendingBill.dueDate).toLocaleDateString()}`
              : 'No pending bills'}
          </p>
          <button
            onClick={() => navigate('/customer/billing')}
            className="mt-1 text-xs font-semibold text-[#1769FF] hover:underline inline-flex items-center gap-1"
          >
            View Billing <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Actions & Usage Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-saas p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-[#102A56]">Daily Data Consumption (GB)</h3>
              <p className="text-xs text-slate-500">Recent 7-day usage trend</p>
            </div>
            <button
              onClick={() => navigate('/customer/usage')}
              className="text-xs font-semibold text-[#1769FF] hover:underline"
            >
              Full Usage Report
            </button>
          </div>
          {chartData.length > 0 ? (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="dataGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1769FF" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#1769FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="dataGB" stroke="#1769FF" strokeWidth={2.5} fill="url(#dataGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-slate-400">
              No usage records available yet.
            </div>
          )}
        </div>

        {/* Quick Actions & Recent Notifications */}
        <div className="space-y-6">
          <div className="card-saas p-5">
            <h3 className="text-base font-bold text-[#102A56] mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => navigate('/customer/plans')}
                className="p-3 rounded-xl bg-[#F4F7FC] hover:bg-blue-50 text-left transition group"
              >
                <Shield className="w-5 h-5 text-[#1769FF] mb-1.5" />
                <p className="text-xs font-bold text-[#102A56]">Change Plan</p>
              </button>
              <button
                onClick={() => navigate('/customer/billing')}
                className="p-3 rounded-xl bg-[#F4F7FC] hover:bg-blue-50 text-left transition"
              >
                <CreditCard className="w-5 h-5 text-emerald-600 mb-1.5" />
                <p className="text-xs font-bold text-[#102A56]">Pay Bill</p>
              </button>
              <button
                onClick={() => navigate('/customer/usage')}
                className="p-3 rounded-xl bg-[#F4F7FC] hover:bg-blue-50 text-left transition"
              >
                <Activity className="w-5 h-5 text-indigo-600 mb-1.5" />
                <p className="text-xs font-bold text-[#102A56]">Usage Stats</p>
              </button>
              <button
                onClick={() => navigate('/customer/complaints')}
                className="p-3 rounded-xl bg-[#F4F7FC] hover:bg-blue-50 text-left transition"
              >
                <HelpCircle className="w-5 h-5 text-amber-600 mb-1.5" />
                <p className="text-xs font-bold text-[#102A56]">Get Support</p>
              </button>
            </div>
          </div>

          <div className="card-saas p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#102A56]">Recent Activity</h3>
              <button
                onClick={() => navigate('/customer/notifications')}
                className="text-xs font-semibold text-[#1769FF] hover:underline"
              >
                View All
              </button>
            </div>
            <div className="space-y-3">
              {data.notifications.slice(0, 3).map((n) => (
                <div key={n._id} className="flex items-start gap-2.5 text-xs">
                  {n.isRead ? (
                    <CheckCircle2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  ) : (
                    <Clock className="w-4 h-4 text-[#1769FF] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-semibold text-[#102A56]">{n.title || 'Notification'}</p>
                    <p className="text-slate-500 line-clamp-1">{n.message}</p>
                  </div>
                </div>
              ))}
              {data.notifications.length === 0 && (
                <p className="text-xs text-slate-400">No recent notifications.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Available Mobile Plans Preview */}
      <div className="card-saas p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-[#102A56]">Recommended 5G Plans</h3>
            <p className="text-xs text-slate-500">Switch or upgrade anytime with instant activation</p>
          </div>
          <button
            onClick={() => navigate('/customer/plans')}
            className="text-xs font-semibold text-[#1769FF] hover:underline"
          >
            Compare All Plans →
          </button>
        </div>
        <div className="scrollbar-hide -mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {data.plans.slice(0, 4).map((plan) => {
            const isCurrent = activeSub?.planId?._id === plan._id;
            return (
              <div
                key={plan._id}
                className={`min-w-[240px] snap-start p-4 rounded-2xl border transition sm:min-w-0 ${
                  isCurrent ? 'border-[#1769FF] bg-blue-50/40' : 'border-slate-200 hover:border-[#1769FF]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <StatusBadge status={plan.planType} />
                  {isCurrent && (
                    <span className="text-[11px] font-bold text-[#1769FF]">ACTIVE</span>
                  )}
                </div>
                <h4 className="mt-3 font-bold text-[#102A56]">{plan.planName}</h4>
                <p className="text-2xl font-extrabold text-[#1769FF] mt-1">
                  ₹{plan.monthlyRent}
                  <span className="text-xs font-normal text-slate-500">/mo</span>
                </p>
                <ul className="mt-3 space-y-1 text-xs text-slate-600">
                  <li>• Data: {plan.dataLimit}</li>
                  <li>• Calls: {plan.callLimit}</li>
                  <li>• SMS: {plan.smsLimit}</li>
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
