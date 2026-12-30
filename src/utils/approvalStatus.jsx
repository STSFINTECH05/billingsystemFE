import React from 'react';
import { Clock, CheckCircle2, XCircle, Send } from 'lucide-react';

export const APPROVAL_STATUS_META = {
  PENDING_APPROVAL: {
    label: 'Pending Admin Approval',
    shortLabel: 'Pending',
    badgeClass: 'bg-[#E5C158]/15 text-[#E5C158] border-[#E5C158]/35',
    dotClass: 'bg-[#E5C158]',
    icon: Clock,
  },
  APPROVED: {
    label: 'Approved',
    shortLabel: 'Approved',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35',
    dotClass: 'bg-emerald-400',
    icon: CheckCircle2,
  },
  REJECTED: {
    label: 'Rejected',
    shortLabel: 'Rejected',
    badgeClass: 'bg-red-500/15 text-red-300 border-red-400/35',
    dotClass: 'bg-red-400',
    icon: XCircle,
  },
  SENT_TO_CUSTOMER: {
    label: 'Sent to Customer',
    shortLabel: 'Sent to Customer',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/35',
    dotClass: 'bg-sky-400',
    icon: Send,
  },
};

export const AUDIT_ACTION_META = {
  CREATED: { label: 'Bill Created', badgeClass: 'bg-[#15181E] text-[#A3A8B4] border-[#E5C158]/25' },
  SUBMITTED: { label: 'Submitted for Approval', badgeClass: 'bg-[#E5C158]/15 text-[#E5C158] border-[#E5C158]/35' },
  RESUBMITTED: { label: 'Edited & Resubmitted', badgeClass: 'bg-[#E5C158]/15 text-[#E5C158] border-[#E5C158]/35' },
  APPROVED: { label: 'Approved by Admin', badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35' },
  REJECTED: { label: 'Rejected by Admin', badgeClass: 'bg-red-500/15 text-red-300 border-red-400/35' },
  SENT_TO_CUSTOMER: { label: 'Sent to Customer', badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/35' },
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
