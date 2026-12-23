import { useEffect, useState } from 'react';
import { Wifi, PhoneCall, MessageSquare, Info } from 'lucide-react';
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
import EmptyState from '../../components/EmptyState';

export default function CustomerUsage() {
  const [usageData, setUsageData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/usage/my')
      .then((res) => setUsageData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const summary = usageData?.summary || {};
  const records = usageData?.records || [];
  const dataRemaining = Math.max(0, Number(((summary.dataLimitGB || 0) - (summary.dataUsed || 0)).toFixed(2)));
  const dataPercent = summary.dataLimitGB
    ? Math.min(100, Math.round((summary.dataUsed / summary.dataLimitGB) * 100))
    : 0;

  const callPercent =
    summary.callMinutesLimit === -1
      ? 25
      : summary.callMinutesLimit
      ? Math.min(100, Math.round((summary.callMinutesUsed / summary.callMinutesLimit) * 100))
      : 0;

  const smsPercent = summary.smsLimit
    ? Math.min(100, Math.round((summary.smsUsed / summary.smsLimit) * 100))
    : 0;

  const chartData = records.map((r) => ({
    date: new Date(r.usageDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
    dataGB: r.dataUsed,
    callMinutes: r.callMinutes,
    sms: r.smsUsed,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="page-kicker">Usage analytics</p>
        <h2 className="page-heading mt-1">Usage details</h2>
      </div>
      <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-blue-50 border border-blue-100 text-xs text-blue-800">
        <Info className="w-4 h-4 shrink-0 text-[#1769FF]" />
        <span>
          Usage metrics reflect demonstration & admin-recorded telemetry for your active{' '}
          <strong>{usageData?.activeSubscription?.planId?.planName || 'TelecomPro'}</strong> subscription.
        </span>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card-saas p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#102A56]">Data Allowance</h3>
            <Wifi className="w-5 h-5 text-[#1769FF]" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center bg-[#F4F7FC] p-3 rounded-xl">
            <div>
              <p className="text-[11px] text-slate-500">Total</p>
              <p className="text-sm font-bold text-[#102A56]">{summary.dataLimitGB || 0} GB</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Used</p>
              <p className="text-sm font-bold text-[#1769FF]">{summary.dataUsed || 0} GB</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Remaining</p>
              <p className="text-sm font-bold text-emerald-600">{dataRemaining} GB</p>
            </div>
          </div>
          <div className="mt-4 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-[#1769FF] rounded-full" style={{ width: `${dataPercent}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">{dataPercent}% utilized</p>
        </div>

        <div className="card-saas p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#102A56]">Voice Call Minutes</h3>
            <PhoneCall className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-center bg-[#F4F7FC] p-3 rounded-xl">
            <div>
              <p className="text-[11px] text-slate-500">Allowance</p>
              <p className="text-sm font-bold text-[#102A56]">{summary.callLimitLabel || 'N/A'}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Used</p>
              <p className="text-sm font-bold text-emerald-600">{summary.callMinutesUsed || 0} mins</p>
            </div>
          </div>
          <div className="mt-4 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${callPercent}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {summary.callMinutesLimit === -1 ? 'Unlimited nationwide calling' : `${callPercent}% utilized`}
          </p>
        </div>

        <div className="card-saas p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#102A56]">SMS Usage</h3>
            <MessageSquare className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center bg-[#F4F7FC] p-3 rounded-xl">
            <div>
              <p className="text-[11px] text-slate-500">Total</p>
              <p className="text-sm font-bold text-[#102A56]">{summary.smsLimit || 0}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Used</p>
              <p className="text-sm font-bold text-indigo-600">{summary.smsUsed || 0}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Left</p>
              <p className="text-sm font-bold text-emerald-600">
                {Math.max(0, (summary.smsLimit || 0) - (summary.smsUsed || 0))}
              </p>
            </div>
          </div>
          <div className="mt-4 w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${smsPercent}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500">{smsPercent}% utilized</p>
        </div>
      </div>

      {/* Chart */}
      <div className="card-saas p-6">
        <h3 className="text-base font-bold text-[#102A56] mb-4">Daily Data & Call Minutes Breakdown</h3>
        {chartData.length === 0 ? (
          <EmptyState title="No usage logs yet" description="Usage records will appear here once recorded." />
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="dataGB" name="Data (GB)" fill="#1769FF" radius={[6, 6, 0, 0]} />
                <Bar dataKey="sms" name="SMS Count" fill="#102A56" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Log Table */}
      {records.length > 0 && (
        <div className="card-saas p-6">
          <h3 className="text-base font-bold text-[#102A56] mb-4">Detailed Usage Logs</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Data Used</th>
                  <th className="py-3 pr-4">Call Minutes</th>
                  <th className="py-3">SMS Used</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => (
                  <tr key={r._id}>
                    <td className="py-3 pr-4 text-slate-600">{new Date(r.usageDate).toLocaleDateString()}</td>
                    <td className="py-3 pr-4 font-semibold text-[#1769FF]">{r.dataUsed} GB</td>
                    <td className="py-3 pr-4 text-slate-700">{r.callMinutes} mins</td>
                    <td className="py-3 text-slate-700">{r.smsUsed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
