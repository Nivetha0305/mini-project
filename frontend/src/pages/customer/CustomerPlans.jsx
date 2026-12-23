import { useEffect, useState } from 'react';
import { Check, Scale, Sparkles, X, Calendar, Smartphone } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';

export default function CustomerPlans() {
  const { addToast } = useToast();
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');
  const [compareIds, setCompareIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [billingCycle, setBillingCycle] = useState('Monthly');
  const [submitting, setSubmitting] = useState(false);
  const [cancelSubId, setCancelSubId] = useState(null);

  const loadData = async () => {
    try {
      const [plansRes, subsRes] = await Promise.all([
        api.get('/plans?status=Active'),
        api.get('/subscriptions/my'),
      ]);
      setPlans(plansRes.data.plans || []);
      setSubscriptions(subsRes.data.subscriptions || []);
    } catch (err) {
      addToast('Failed to load plans', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        addToast('You can compare up to 3 plans at a time', 'info');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleSubscribe = async () => {
    if (!selectedPlan) return;
    setSubmitting(true);
    try {
      const res = await api.post('/subscriptions', {
        planId: selectedPlan._id,
        billingCycle,
      });
      addToast(res.data.message || 'Subscribed successfully!');
      setSelectedPlan(null);
      await loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Subscription failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!cancelSubId) return;
    setSubmitting(true);
    try {
      await api.put(`/subscriptions/${cancelSubId}/status`, { status: 'Cancelled' });
      addToast('Subscription cancelled');
      setCancelSubId(null);
      await loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not cancel subscription', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const activeSub = subscriptions.find((s) => s.status === 'Active');
  const filteredPlans =
    filterType === 'All' ? plans : plans.filter((p) => p.planType === filterType);
  const comparedPlans = plans.filter((p) => compareIds.includes(p._id));

  return (
    <div className="space-y-6">
      {/* Active Subscription Banner */}
      {activeSub && (
        <div className="card-saas p-6 border-l-4 border-l-[#1769FF] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1769FF]">
                Active Subscription
              </span>
              <StatusBadge status={activeSub.status} />
              <StatusBadge status={activeSub.planId?.planType} />
            </div>
            <h2 className="text-xl font-extrabold text-[#102A56] mt-1">
              {activeSub.planId?.planName} — ₹
              {activeSub.billingCycle === 'Yearly'
                ? activeSub.planId?.yearlyRent
                : activeSub.planId?.monthlyRent}
              /{activeSub.billingCycle === 'Yearly' ? 'yr' : 'mo'}
            </h2>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Valid from {new Date(activeSub.startDate).toLocaleDateString()} to{' '}
              {new Date(activeSub.endDate).toLocaleDateString()}
            </p>
          </div>
          <button
            onClick={() => setCancelSubId(activeSub._id)}
            className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition self-start md:self-center"
          >
            Cancel Subscription
          </button>
        </div>
      )}

      {/* Filter & Compare Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200">
          {['All', 'Prepaid', 'Postpaid'].map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                filterType === type
                  ? 'bg-[#102A56] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        {compareIds.length >= 2 && (
          <button
            onClick={() => setShowCompare(true)}
            className="px-4 py-2.5 rounded-xl bg-[#1769FF] text-white text-xs font-semibold flex items-center gap-2 shadow-sm hover:bg-[#0F56D9] transition"
          >
            <Scale className="w-4 h-4" />
            Compare Selected ({compareIds.length})
          </button>
        )}
      </div>

      {/* Plans Grid */}
      {filteredPlans.length === 0 ? (
        <div className="card-saas">
          <EmptyState icon={Smartphone} title="No plans found" description="Try switching the filter." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredPlans.map((plan) => {
            const isCurrent = activeSub?.planId?._id === plan._id;
            const isCompared = compareIds.includes(plan._id);
            return (
              <div
                key={plan._id}
                className={`card-saas-hover p-6 flex flex-col justify-between ${
                  isCurrent ? 'ring-2 ring-[#1769FF]' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <StatusBadge status={plan.planType} />
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1769FF]">
                        <Sparkles className="w-3.5 h-3.5" /> Current Plan
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-extrabold text-[#102A56] mt-4">{plan.planName}</h3>
                  <p className="text-xs text-slate-500 mt-1 min-h-[32px]">{plan.description}</p>

                  <div className="mt-4 pb-4 border-b border-slate-100 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-[#102A56]">₹{plan.monthlyRent}</span>
                    <span className="text-xs text-slate-500">/ month</span>
                    <span className="ml-auto text-xs font-semibold text-emerald-600">
                      ₹{plan.yearlyRent}/yr
                    </span>
                  </div>

                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span>
                        <strong>Data:</strong> {plan.dataLimit}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span>
                        <strong>Calls:</strong> {plan.callLimit}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span>
                        <strong>SMS:</strong> {plan.smsLimit}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                  <button
                    onClick={() => {
                      setSelectedPlan(plan);
                      setBillingCycle('Monthly');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#0F56D9] text-white text-xs font-semibold transition"
                  >
                    {isCurrent ? 'Renew Plan' : 'Subscribe'}
                  </button>
                  <button
                    onClick={() => toggleCompare(plan._id)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition ${
                      isCompared
                        ? 'bg-[#102A56] text-white border-[#102A56]'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {isCompared ? 'Selected' : 'Compare'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Subscription History */}
      <div className="card-saas p-6">
        <h3 className="text-base font-bold text-[#102A56] mb-4">Subscription History</h3>
        {subscriptions.length === 0 ? (
          <EmptyState title="No subscriptions yet" description="Choose a plan above to activate your 5G connection." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3 pr-4">Plan</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Cycle</th>
                  <th className="py-3 pr-4">Start Date</th>
                  <th className="py-3 pr-4">End Date</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subscriptions.map((sub) => (
                  <tr key={sub._id}>
                    <td className="py-3.5 pr-4 font-semibold text-[#102A56]">
                      {sub.planId?.planName || 'Plan'}
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={sub.planId?.planType || 'Prepaid'} />
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600">{sub.billingCycle}</td>
                    <td className="py-3.5 pr-4 text-slate-500">
                      {new Date(sub.startDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-500">
                      {new Date(sub.endDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5">
                      <StatusBadge status={sub.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Subscribe Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#102A56]">Subscribe to {selectedPlan.planName}</h3>
              <button onClick={() => setSelectedPlan(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-1">{selectedPlan.description}</p>

            <div className="mt-5 space-y-3">
              <label className="block text-xs font-semibold uppercase text-slate-500">
                Select Billing Cycle
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setBillingCycle('Monthly')}
                  className={`p-3 rounded-xl border text-left transition ${
                    billingCycle === 'Monthly'
                      ? 'border-[#1769FF] bg-blue-50/50'
                      : 'border-slate-200'
                  }`}
                >
                  <p className="text-xs font-semibold text-slate-500">Monthly</p>
                  <p className="text-lg font-extrabold text-[#102A56]">₹{selectedPlan.monthlyRent}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('Yearly')}
                  className={`p-3 rounded-xl border text-left transition ${
                    billingCycle === 'Yearly'
                      ? 'border-[#1769FF] bg-blue-50/50'
                      : 'border-slate-200'
                  }`}
                >
                  <p className="text-xs font-semibold text-emerald-600">Yearly (Save!)</p>
                  <p className="text-lg font-extrabold text-[#102A56]">₹{selectedPlan.yearlyRent}</p>
                </button>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setSelectedPlan(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSubscribe}
                disabled={submitting}
                className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#1769FF] hover:bg-[#0F56D9] disabled:opacity-60"
              >
                {submitting ? 'Activating...' : 'Confirm Subscription'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {showCompare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl overflow-x-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#102A56]">Plan Comparison</h3>
              <button onClick={() => setShowCompare(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-3 pr-4 text-slate-500">Feature</th>
                  {comparedPlans.map((p) => (
                    <th key={p._id} className="py-3 px-4 font-bold text-[#102A56]">
                      {p.planName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 pr-4 font-medium text-slate-500">Type</td>
                  {comparedPlans.map((p) => (
                    <td key={p._id} className="py-3 px-4"><StatusBadge status={p.planType} /></td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-slate-500">Monthly Rent</td>
                  {comparedPlans.map((p) => (
                    <td key={p._id} className="py-3 px-4 font-bold text-[#1769FF]">₹{p.monthlyRent}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-slate-500">Yearly Rent</td>
                  {comparedPlans.map((p) => (
                    <td key={p._id} className="py-3 px-4 font-semibold">₹{p.yearlyRent}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-slate-500">Data Limit</td>
                  {comparedPlans.map((p) => (
                    <td key={p._id} className="py-3 px-4">{p.dataLimit}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-slate-500">Call Limit</td>
                  {comparedPlans.map((p) => (
                    <td key={p._id} className="py-3 px-4">{p.callLimit}</td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 pr-4 font-medium text-slate-500">SMS Limit</td>
                  {comparedPlans.map((p) => (
                    <td key={p._id} className="py-3 px-4">{p.smsLimit} SMS</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelSubId)}
        title="Cancel Subscription"
        message="Are you sure you want to cancel your active mobile subscription? Your plan benefits will stop immediately."
        confirmText="Yes, Cancel"
        confirmVariant="danger"
        loading={submitting}
        onConfirm={handleCancelSubscription}
        onCancel={() => setCancelSubId(null)}
      />
    </div>
  );
}
