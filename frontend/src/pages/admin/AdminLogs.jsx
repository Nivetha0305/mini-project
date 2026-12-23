import { useEffect, useState } from 'react';
import { ScrollText } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';

export default function AdminLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/reports/logs')
      .then((res) => setLogs(res.data.logs || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="card-saas p-6">
      <h2 className="text-lg font-bold text-[#102A56] mb-1">System Activity Logs</h2>
      <p className="text-xs text-slate-500 mb-4">Real-time audit trail of authentication, billing, and administrative actions</p>

      {logs.length === 0 ? (
        <EmptyState icon={ScrollText} title="No activity logs recorded" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
              <tr>
                <th className="py-3 pr-4">Timestamp</th>
                <th className="py-3 pr-4">Actor</th>
                <th className="py-3 pr-4">Module</th>
                <th className="py-3 pr-4">Action</th>
                <th className="py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((log) => (
                <tr key={log._id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-4 text-xs text-slate-500 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="font-semibold text-[#102A56]">{log.actorName}</span>
                    <span className="ml-1.5 text-[11px] uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {log.actorRole}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-xs font-semibold text-[#1769FF]">{log.module}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-slate-700">{log.action}</td>
                  <td className="py-3 text-xs text-slate-600">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
