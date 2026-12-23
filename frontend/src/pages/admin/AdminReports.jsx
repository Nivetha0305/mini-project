import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminReports() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/reports/overview')
      .then((res) => setReport(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = report?.stats || {};
  const charts = report?.charts || {};

  const subStatusData = Object.entries(charts.subStatusCounts || {}).map(([status, count]) => ({
    status,
    count,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Analytics</p>
        <h2 className="page-heading mt-1">Business reports</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="card-saas p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Total Collected Revenue</p>
          <p className="text-2xl font-extrabold text-[#102A56] mt-2">₹{stats.totalRevenue ?? 0}</p>
        </div>
        <div className="card-saas p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Pending Bills</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-2">{stats.pendingBillsCount ?? 0}</p>
        </div>
        <div className="card-saas p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Overdue Bills</p>
          <p className="text-2xl font-extrabold text-red-600 mt-2">{stats.overdueBillsCount ?? 0}</p>
        </div>
        <div className="card-saas p-5">
          <p className="text-xs font-semibold uppercase text-slate-400">Open Complaints</p>
          <p className="text-2xl font-extrabold text-[#1769FF] mt-2">{stats.openComplaintsCount ?? 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-saas p-6">
          <h3 className="text-base font-bold text-[#102A56] mb-4">Monthly Revenue Report</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.monthlyRevenueSeries || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="revenue" name="Revenue (₹)" fill="#1769FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-saas p-6">
          <h3 className="text-base font-bold text-[#102A56] mb-4">Subscription Status Breakdown</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subStatusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Subscriptions" fill="#102A56" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
