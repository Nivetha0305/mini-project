import { useEffect, useState } from 'react';
import { CreditCard, Download, CheckCircle2, Receipt, X, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { downloadInvoicePDF, downloadReceiptPDF } from '../../utils/pdfGenerator';
import LoadingSpinner from '../../components/LoadingSpinner';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';

const PAYMENT_METHODS = ['UPI', 'Debit Card', 'Credit Card', 'Net Banking'];

export default function CustomerBilling() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [bills, setBills] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingBill, setPayingBill] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('aarav@okaxis');
  const [processing, setProcessing] = useState(false);

  const loadData = async () => {
    try {
      const [billsRes, payRes] = await Promise.all([api.get('/bills/my'), api.get('/payments/my')]);
      setBills(billsRes.data.bills || []);
      setPayments(payRes.data.payments || []);
    } catch {
      addToast('Failed to load billing records', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (!payingBill) return;
    setProcessing(true);
    try {
      const res = await api.post('/payments', {
        billId: payingBill._id,
        paymentMethod,
      });
      addToast(`Payment successful! Txn ID: ${res.data.payment.transactionId}`);
      setPayingBill(null);
      await loadData();
    } catch (err) {
      addToast(err.response?.data?.message || 'Payment failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Bills Section */}
      <div className="card-saas p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-[#102A56]">Monthly Bills & Invoices</h2>
            <p className="text-xs text-slate-500">View, pay, and download PDF invoices</p>
          </div>
        </div>

        {bills.length === 0 ? (
          <EmptyState icon={Receipt} title="No bills generated yet" description="Your monthly bills will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3 pr-4">Bill ID</th>
                  <th className="py-3 pr-4">Plan</th>
                  <th className="py-3 pr-4">Bill Date</th>
                  <th className="py-3 pr-4">Due Date</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bills.map((bill) => (
                  <tr key={bill._id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-semibold text-[#102A56]">
                      {bill.billNumber || bill._id.slice(-8).toUpperCase()}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600">
                      {bill.subscriptionId?.planId?.planName || 'Mobile Plan'}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-500">
                      {new Date(bill.billDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-500">
                      {new Date(bill.dueDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 pr-4 font-bold text-[#102A56]">
                      ₹{bill.amount}
                      {bill.additionalCharges > 0 && (
                        <span className="block text-[11px] font-normal text-slate-400">
                          (incl. ₹{bill.additionalCharges} extra)
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={bill.paymentStatus} />
                    </td>
                    <td className="py-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => downloadInvoicePDF(bill, user)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Invoice
                      </button>
                      {bill.paymentStatus !== 'Paid' && (
                        <button
                          onClick={() => setPayingBill(bill)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1769FF] hover:bg-[#0F56D9] text-white text-xs font-semibold transition"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          Pay Now
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Payment History Section */}
      <div className="card-saas p-6">
        <h2 className="text-lg font-bold text-[#102A56] mb-1">Payment History</h2>
        <p className="text-xs text-slate-500 mb-4">Download official receipts for completed transactions</p>

        {payments.length === 0 ? (
          <EmptyState icon={CheckCircle2} title="No payments yet" description="Completed payments will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-400 border-b border-slate-100">
                <tr>
                  <th className="py-3 pr-4">Transaction ID</th>
                  <th className="py-3 pr-4">Invoice</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Method</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-[#102A56]">
                      {p.transactionId}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-600">{p.billId?.billNumber || '-'}</td>
                    <td className="py-3.5 pr-4 text-slate-500">
                      {new Date(p.paymentDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 pr-4 text-slate-700">{p.paymentMethod}</td>
                    <td className="py-3.5 pr-4 font-bold text-emerald-600">₹{p.amountPaid}</td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={p.paymentStatus} />
                    </td>
                    <td className="py-3.5 text-right">
                      <button
                        onClick={() => downloadReceiptPDF(p, user)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Receipt PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Simulated Payment Gateway Modal */}
      {payingBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handlePaySubmit}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="text-lg font-bold text-[#102A56]">TelecomPro Pay Gateway</h3>
              </div>
              <button
                type="button"
                onClick={() => setPayingBill(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 p-4 rounded-xl bg-[#F4F7FC] flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">
                  Invoice: {payingBill.billNumber || payingBill._id.slice(-8)}
                </p>
                <p className="text-sm font-bold text-[#102A56]">Total Payable</p>
              </div>
              <span className="text-2xl font-extrabold text-[#1769FF]">₹{payingBill.amount}</span>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-2">
                Payment Method
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                      paymentMethod === m
                        ? 'border-[#1769FF] bg-blue-50 text-[#1769FF]'
                        : 'border-slate-200 text-slate-600'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === 'UPI' ? (
              <div className="mt-4">
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Simulated UPI ID
                </label>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            ) : (
              <div className="mt-4 p-3 rounded-xl bg-amber-50 border border-amber-100 text-xs text-amber-800">
                Simulated {paymentMethod} checkout. No real card numbers, CVVs, or banking credentials are collected or stored.
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPayingBill(null)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={processing}
                className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60"
              >
                {processing ? 'Processing...' : `Pay ₹${payingBill.amount}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
