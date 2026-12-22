import React from 'react';
import { Clock, CheckCircle2, XCircle, Send } from 'lucide-react';

export const APPROVAL_STATUS_META = {
  PENDING_APPROVAL: {
    label: 'Pending Admin Approval',
    shortLabel: 'Pending',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    icon: Clock,
  },
  APPROVED: {
    label: 'Approved',
    shortLabel: 'Approved',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dotClass: 'bg-emerald-500',
    icon: CheckCircle2,
  },
  REJECTED: {
    label: 'Rejected',
    shortLabel: 'Rejected',
    badgeClass: 'bg-red-100 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
    icon: XCircle,
  },
  SENT_TO_CUSTOMER: {
    label: 'Sent to Customer',
    shortLabel: 'Sent to Customer',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    dotClass: 'bg-blue-500',
    icon: Send,
  },
};

export const AUDIT_ACTION_META = {
  CREATED: { label: 'Bill Created', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
  SUBMITTED: { label: 'Submitted for Approval', badgeClass: 'bg-amber-100 text-amber-800 border-amber-200' },
  RESUBMITTED: { label: 'Edited & Resubmitted', badgeClass: 'bg-amber-100 text-amber-800 border-amber-200' },
  APPROVED: { label: 'Approved by Admin', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  REJECTED: { label: 'Rejected by Admin', badgeClass: 'bg-red-100 text-red-700 border-red-200' },
  SENT_TO_CUSTOMER: { label: 'Sent to Customer', badgeClass: 'bg-blue-100 text-blue-800 border-blue-200' },
};

export const getStatusMeta = (status) =>
  APPROVAL_STATUS_META[status] || APPROVAL_STATUS_META.APPROVED;

export const ApprovalStatusBadge = ({ status, compact = false }) => {
  const meta = getStatusMeta(status);
  const Icon = meta.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 border rounded-full font-semibold whitespace-nowrap ${
        compact ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1'
      } ${meta.badgeClass}`}
    >
      <Icon size={compact ? 11 : 13} />
      <span>{compact ? meta.shortLabel : meta.label}</span>
    </span>
  );
};
