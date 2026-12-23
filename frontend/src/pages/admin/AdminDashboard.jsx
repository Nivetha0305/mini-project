import { useEffect, useState } from 'react';
import { Users, Layers, Smartphone, IndianRupee } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';

const PIE_COLORS = ['#1769FF', '#10B981', '#F59E0B', '#6366F1', '#EC4899', '#102A56'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/reports/overview')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = data?.stats || {};
  const charts = data?.charts || {};

  const kpis = [
    {
      label: 'Total Customers',
      value: stats.totalCustomers ?? 0,
      icon: Users,
      color: 'bg-blue-50 text-[#1769FF]',
    },
    {
      label: 'Active Subscriptions',
      value: stats.activeSubscriptions ?? 0,
      icon: Layers,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Total Plans',
      value: stats.totalPlans ?? 0,
      icon: Smartphone,
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Monthly Revenue',
      value: `₹${stats.monthlyRevenue ?? 0}`,
      icon: IndianRupee,
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1769FF]">Operations overview</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#102A56]">Business Dashboard</h2>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          System operational
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="card-saas-hover p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {kpi.label}
                </p>
                <p className="text-2xl font-extrabold text-[#102A56] mt-2">{kpi.value}</p>
              </div>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${kpi.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Chart */}
        <div className="lg:col-span-2 card-saas p-6">
          <h3 className="text-base font-bold text-[#102A56]">Monthly Revenue Trend</h3>
          <p className="text-xs text-slate-500 mb-4">Last 6 months collected revenue (INR)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthlyRevenueSeries || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="revenue" name="Revenue (₹)" fill="#1769FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subscription Statistics */}
        <div className="card-saas p-6">
          <h3 className="text-base font-bold text-[#102A56]">Subscriptions by Plan</h3>
          <p className="text-xs text-slate-500 mb-4">Distribution across mobile packs</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.subscriptionByPlan || []}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label
                >
                  {(charts.subscriptionByPlan || []).map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Payment Stats & Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-saas p-6">
          <h3 className="text-base font-bold text-[#102A56] mb-1">Payment Statistics</h3>
          <p className="text-xs text-slate-500 mb-4">Total collections by payment method</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.paymentByMethod || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="method" width={85} tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip />
                <Bar dataKey="amount" name="Amount (₹)" fill="#102A56" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Customers */}
        <div className="card-saas p-6">
          <h3 className="text-base font-bold text-[#102A56] mb-4">Recent Registrations</h3>
          <div className="space-y-3">
            {(data?.recentCustomers || []).map((c) => (
              <div key={c._id} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <div>
                  <p className="text-sm font-semibold text-[#102A56]">{c.customerName}</p>
                  <p className="text-xs text-slate-500">{c.email}</p>
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(c.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Complaints */}
        <div className="card-saas p-6">
          <h3 className="text-base font-bold text-[#102A56] mb-4">Recent Complaints</h3>
          <div className="space-y-3">
            {(data?.recentComplaints || []).map((comp) => (
              <div key={comp._id} className="py-2 border-b border-slate-100 last:border-0">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#102A56]">{comp.complaintCategory}</p>
                  <StatusBadge status={comp.status} />
                </div>
                <p className="text-xs text-slate-500 mt-1 line-clamp-1">{comp.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
