import React, { useState, useEffect, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { ApprovalStatusBadge, AUDIT_ACTION_META } from '../utils/approvalStatus';
import {
  X,
  CheckCircle2,
  XCircle,
  Send,
  Edit3,
  Printer,
  History,
  User,
  FileText,
  AlertTriangle,
  Lock,
} from 'lucide-react';

const formatMoney = (val) =>
  `₹${parseFloat(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const BillDetailModal = ({
  invoice,
  onClose,
  onUpdated,
  onPreviewTaxInvoice,
  onEditRejected,
}) => {
  const { user } = useContext(AuthContext);
  const { refreshNotifications, showToast } = useContext(NotificationContext);
  const isAdmin = user?.role === 'ADMIN';

  const [actionMode, setActionMode] = useState(null); // 'approve' | 'reject' | 'send' | null
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [approveNotes, setApproveNotes] = useState('');
  const [sendChannel, setSendChannel] = useState('INVOICE_HANDOVER');
  const [sendEmail, setSendEmail] = useState(invoice?.customer_email || '');
  const [sendNotes, setSendNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    setActionMode(null);
    setRejectReason('');
    setRejectError('');
    setApproveNotes('');
    setSendChannel('INVOICE_HANDOVER');
    setSendEmail(invoice?.customer_email || '');
    setSendNotes('');
  }, [invoice?.id, invoice?.customer_email]);

  if (!invoice) return null;

  const status = invoice.approval_status || 'APPROVED';
  const canPrintInvoice = isAdmin || status === 'APPROVED' || status === 'SENT_TO_CUSTOMER';
  const auditLogs = Array.isArray(invoice.audit_logs) ? invoice.audit_logs : [];
  const items = Array.isArray(invoice.items) ? invoice.items : [];

  const handleConfirmApprove = async () => {
    setProcessing(true);
    try {
      const { data } = await api.post(`/billing/invoices/${invoice.id}/approve`, {
        notes: approveNotes.trim() || undefined,
      });
      showToast('success', `Bill ${data.invoice_number} approved and stock updated.`);
      setActionMode(null);
      setApproveNotes('');
      await refreshNotifications();
      if (onUpdated) onUpdated(data);
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to approve bill.');
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectError('Please enter a rejection reason before rejecting this bill.');
      return;
    }
    setRejectError('');
    setProcessing(true);
    try {
      const { data } = await api.post(`/billing/invoices/${invoice.id}/reject`, {
        reason: trimmed,
      });
      showToast('info', `Bill ${data.invoice_number} rejected and staff notified.`);
      setActionMode(null);
      setRejectReason('');
      await refreshNotifications();
      if (onUpdated) onUpdated(data);
    } catch (err) {
      setRejectError(err.response?.data?.error || 'Failed to reject bill.');
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmSend = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const { data } = await api.post(`/billing/invoices/${invoice.id}/send-customer`, {
        channel: sendChannel,
        customer_email: sendEmail.trim() || undefined,
        notes: sendNotes.trim() || undefined,
      });
      showToast('success', `Bill ${data.invoice_number} marked as Sent to Customer.`);
      setActionMode(null);
      setSendNotes('');
      await refreshNotifications();
      if (onUpdated) onUpdated(data);
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to send bill to customer.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-lg font-bold text-slate-900">{invoice.invoice_number}</h3>
              <ApprovalStatusBadge status={status} />
              {invoice.submission_count > 1 && (
                <span className="text-[11px] font-semibold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                  Revision #{invoice.submission_count}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Submitted {new Date(invoice.submitted_at || invoice.created_at).toLocaleString('en-IN')}
              {invoice.created_by_name ? ` by ${invoice.created_by_name}` : ''}
              {invoice.warehouse_name ? ` • ${invoice.warehouse_name}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {canPrintInvoice ? (
              <button
                type="button"
                onClick={() => onPreviewTaxInvoice && onPreviewTaxInvoice(invoice)}
                className="btn-outline text-xs py-1.5 px-3"
              >
                <Printer size={14} /> Tax Invoice / PDF
              </button>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg"
                title="Customer invoice print/send unlocks after Admin approval"
              >
                <Lock size={13} /> Locked until Approved
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70 transition"
              title="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Rejection Alert */}
          {status === 'REJECTED' && invoice.rejection_reason && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <AlertTriangle size={19} className="text-red-600 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-wider text-red-700">
                  Rejected by {invoice.rejected_by_name || 'Admin'}
                  {invoice.rejected_at
                    ? ` on ${new Date(invoice.rejected_at).toLocaleString('en-IN')}`
                    : ''}
                </p>
                <p className="text-sm text-red-900 font-medium mt-1 whitespace-pre-wrap">
                  {invoice.rejection_reason}
                </p>
              </div>
            </div>
          )}

          {/* Sent to Customer Confirmation */}
          {status === 'SENT_TO_CUSTOMER' && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-blue-900">
              <div className="flex items-center gap-2 font-medium">
                <Send size={15} className="text-blue-600" />
                <span>
                  Sent to customer by <strong>{invoice.sent_by_name || 'Staff'}</strong> on{' '}
                  <strong>
                    {invoice.sent_to_customer_at
                      ? new Date(invoice.sent_to_customer_at).toLocaleString('en-IN')
                      : 'N/A'}
                  </strong>
                  {invoice.sent_channel ? ` (${invoice.sent_channel.replace(/_/g, ' ')})` : ''}
                </span>
              </div>
              {invoice.sent_notes && (
                <span className="text-blue-700 italic">Note: {invoice.sent_notes}</span>
              )}
            </div>
          )}

          {/* Customer & Bill Metadata Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5 text-sm">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                <User size={14} /> Customer Details
              </div>
              <p className="font-bold text-slate-900">{invoice.customer_name || 'Walk-in Guest'}</p>
              {invoice.customer_phone && (
                <p className="text-xs text-slate-600">Mobile: {invoice.customer_phone}</p>
              )}
              {invoice.customer_email && (
                <p className="text-xs text-slate-600">Email: {invoice.customer_email}</p>
              )}
              {invoice.area && <p className="text-xs text-slate-600">Area: {invoice.area}</p>}
              {invoice.customer_gstin && (
                <p className="text-xs font-semibold text-slate-700">GSTIN: {invoice.customer_gstin}</p>
              )}
              {invoice.to_details && (
                <p className="text-xs text-slate-600 pt-1 border-t border-slate-200/80 whitespace-pre-wrap">
                  To: {invoice.to_details}
                </p>
              )}
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5 text-xs">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                <FileText size={14} /> Summary & Billing Details
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Created By:</span>
                <span className="font-semibold text-slate-800">
                  {invoice.created_by_name || 'Admin'} ({invoice.created_by_role || 'ADMIN'})
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Rate Tier / Payment:</span>
                <span className="font-semibold text-slate-800">
                  {invoice.rate_type || 'REGULAR'} • {invoice.payment_method || 'CASH'}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal:</span>
                <span className="font-medium text-slate-800">{formatMoney(invoice.subtotal)}</span>
              </div>
              {parseFloat(invoice.discount_amount || 0) > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount:</span>
                  <span>- {formatMoney(invoice.discount_amount)}</span>
                </div>
              )}
              {parseFloat(invoice.tax_amount || 0) > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Tax ({invoice.tax_rate}%):</span>
                  <span>{formatMoney(invoice.tax_amount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
                <span>Grand Total (Net):</span>
                <span className="text-base text-brand-accent">
                  {formatMoney(invoice.net_amount ?? invoice.grand_total)}
                </span>
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
              Line Items ({items.length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/70 text-slate-500 uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">#</th>
                    <th className="py-2.5 px-3">Item Name</th>
                    <th className="py-2.5 px-3">HSN</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Rate</th>
                    <th className="py-2.5 px-3 text-right">GST %</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item, idx) => (
                    <tr key={item.id || idx} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 text-slate-500">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">{item.item_title}</td>
                      <td className="py-2.5 px-3 text-slate-500">{item.hsn_code || '—'}</td>
                      <td className="py-2.5 px-3 text-right font-medium">{item.qty}</td>
                      <td className="py-2.5 px-3 text-right">{formatMoney(item.applied_rate)}</td>
                      <td className="py-2.5 px-3 text-right">{parseFloat(item.gst_percent || 0)}%</td>
                      <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                        {formatMoney(item.line_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Complete Audit History Timeline */}
          <div className="border border-slate-200 rounded-xl p-4 bg-white">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
              <History size={14} /> Bill History & Audit Trail
            </div>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-slate-400">
                Created on {new Date(invoice.created_at).toLocaleString('en-IN')}
                {invoice.created_by_name ? ` by ${invoice.created_by_name}` : ''}.
              </p>
            ) : (
              <div className="space-y-3 relative before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                {auditLogs.map((log) => {
                  const meta = AUDIT_ACTION_META[log.action] || {
                    label: log.action,
                    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
                  };
                  return (
                    <div key={log.id} className="flex items-start gap-3 pl-0.5 relative">
                      <span className="w-4 h-4 rounded-full bg-white border-2 border-brand-accent shrink-0 mt-0.5 z-10" />
                      <div className="flex-1 min-w-0 bg-slate-50 border border-slate-200/80 rounded-lg px-3 py-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`px-2 py-0.5 rounded-full border font-semibold ${meta.badgeClass}`}>
                            {meta.label}
                          </span>
                          <span className="text-slate-400">
                            {new Date(log.created_at).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <p className="text-slate-700 mt-1">
                          By <strong className="text-slate-900">{log.actor_name}</strong> ({log.actor_role})
                        </p>
                        {log.reason && (
                          <p className="text-red-700 bg-red-50 border border-red-200 rounded px-2 py-1 mt-1.5 font-medium">
                            Reason: {log.reason}
                          </p>
                        )}
                        {log.details?.previous_rejection_reason && (
                          <p className="text-slate-500 mt-1 italic">
                            Addressed previous rejection: "{log.details.previous_rejection_reason}"
                          </p>
                        )}
                        {log.details?.channel && (
                          <p className="text-blue-700 mt-1">
                            Channel: {String(log.details.channel).replace(/_/g, ' ')}
                            {log.details.customer_email ? ` (${log.details.customer_email})` : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Interactive Action Confirmation Panels */}
          {actionMode === 'approve' && isAdmin && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
              <h4 className="text-sm font-bold text-emerald-900">Confirm Bill Approval</h4>
              <p className="text-xs text-emerald-800">
                Approving <strong>{invoice.invoice_number}</strong> for{' '}
                <strong>{formatMoney(invoice.net_amount ?? invoice.grand_total)}</strong> will deduct
                warehouse stock and notify <strong>{invoice.created_by_name || 'the staff member'}</strong>.
              </p>
              <input
                type="text"
                placeholder="Optional approval note for staff..."
                className="input-field bg-white text-xs py-2"
                value={approveNotes}
                onChange={(e) => setApproveNotes(e.target.value)}
              />
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActionMode(null)}
                  disabled={processing}
                  className="btn-outline text-xs py-1.5 px-3 bg-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmApprove}
                  disabled={processing}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-1.5 px-4 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <CheckCircle2 size={14} />
                  {processing ? 'Approving...' : 'Confirm Approval'}
                </button>
              </div>
            </div>
          )}

          {actionMode === 'reject' && isAdmin && (
            <form onSubmit={handleConfirmReject} className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-3">
              <h4 className="text-sm font-bold text-red-900">Reject Bill — Mandatory Reason Required</h4>
              <p className="text-xs text-red-800">
                Explain clearly what must be corrected. This exact reason will be saved in audit history and sent to{' '}
                <strong>{invoice.created_by_name || 'the staff member'}</strong>.
              </p>
              {rejectError && (
                <div className="text-xs font-semibold text-red-700 bg-white border border-red-300 rounded px-3 py-2">
                  {rejectError}
                </div>
              )}
              <textarea
                rows={3}
                required
                placeholder="e.g., Incorrect discount applied, verify MRP or customer GSTIN before resubmitting..."
                className="input-field bg-white text-xs py-2"
                value={rejectReason}
                onChange={(e) => {
                  setRejectReason(e.target.value);
                  if (rejectError) setRejectError('');
                }}
              />
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActionMode(null);
                    setRejectError('');
                  }}
                  disabled={processing}
                  className="btn-outline text-xs py-1.5 px-3 bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing || !rejectReason.trim()}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold text-xs py-1.5 px-4 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <XCircle size={14} />
                  {processing ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          )}

          {actionMode === 'send' && status === 'APPROVED' && (
            <form onSubmit={handleConfirmSend} className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-3">
              <h4 className="text-sm font-bold text-blue-900">Send Approved Bill to Customer</h4>
              <p className="text-xs text-blue-800">
                Confirm delivery of approved bill <strong>{invoice.invoice_number}</strong> to{' '}
                <strong>{invoice.customer_name || 'Customer'}</strong>. Status will update to{' '}
                <strong>Sent to Customer</strong> with timestamp recorded.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-blue-900 mb-1">Delivery Channel</label>
                  <select
                    className="input-field bg-white text-xs py-2"
                    value={sendChannel}
                    onChange={(e) => setSendChannel(e.target.value)}
                  >
                    <option value="INVOICE_HANDOVER">Printed / Direct Handover</option>
                    <option value="WHATSAPP">WhatsApp / Digital PDF</option>
                    <option value="DIRECT_SHARE">Direct Customer Copy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-blue-900 mb-1">
                    Customer Contact / Ref (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Phone / ref / contact"
                    className="input-field bg-white text-xs py-2"
                    value={sendEmail}
                    onChange={(e) => setSendEmail(e.target.value)}
                  />
                </div>
              </div>
              <input
                type="text"
                placeholder="Optional dispatch note (e.g., Sent PDF copy via counter/WhatsApp)..."
                className="input-field bg-white text-xs py-2"
                value={sendNotes}
                onChange={(e) => setSendNotes(e.target.value)}
              />
              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActionMode(null)}
                  disabled={processing}
                  className="btn-outline text-xs py-1.5 px-3 bg-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-1.5 px-4 rounded-lg inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send size={14} />
                  {processing ? 'Sending...' : 'Confirm & Send to Customer'}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500">
            {status === 'PENDING_APPROVAL' && !isAdmin && (
              <span className="text-amber-700 font-medium">
                Waiting for Admin review. You cannot send this bill to the customer before approval.
              </span>
            )}
            {status === 'REJECTED' && !isAdmin && (
              <span className="text-red-700 font-medium">
                Fix the issue listed above and resubmit for Admin approval.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 ml-auto">
            {isAdmin && status === 'PENDING_APPROVAL' && actionMode === null && (
              <>
                <button
                  type="button"
                  onClick={() => setActionMode('reject')}
                  className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-semibold text-xs py-2 px-4 rounded-lg inline-flex items-center gap-1.5 transition"
                >
                  <XCircle size={15} /> Reject Bill
                </button>
                <button
                  type="button"
                  onClick={() => setActionMode('approve')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 px-4 rounded-lg inline-flex items-center gap-1.5 transition shadow-sm"
                >
                  <CheckCircle2 size={15} /> Approve Bill
                </button>
              </>
            )}

            {status === 'APPROVED' && actionMode === null && (
              <button
                type="button"
                onClick={() => setActionMode('send')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs py-2 px-4 rounded-lg inline-flex items-center gap-1.5 transition shadow-sm"
              >
                <Send size={15} /> Send to Customer
              </button>
            )}

            {!isAdmin && status === 'REJECTED' && onEditRejected && (
              <button
                type="button"
                onClick={() => onEditRejected(invoice)}
                className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs py-2 px-4 rounded-lg inline-flex items-center gap-1.5 transition shadow-sm"
              >
                <Edit3 size={15} /> Edit & Resubmit
              </button>
            )}

            <button type="button" onClick={onClose} className="btn-outline text-xs py-2 px-4">
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillDetailModal;
