import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import api from '../api';
import { WarehouseContext } from '../context/WarehouseContext';
import { NotificationContext } from '../context/NotificationContext';
import { ApprovalStatusBadge } from '../utils/approvalStatus';
import BillDetailModal from '../components/BillDetailModal';
import BillModal from '../components/BillModal';
import {
  Search,
  RotateCcw,
  Eye,
  Edit3,
  Send,
  Lock,
  ShoppingCart,
  FileCheck2,
  AlertTriangle,
} from 'lucide-react';

const formatMoney = (val) =>
  `₹${parseFloat(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const STAFF_TABS = [
  { key: 'ALL', label: 'All Submitted' },
  { key: 'PENDING_APPROVAL', label: 'Pending Approval' },
  { key: 'APPROVED', label: 'Approved (Ready to Send)' },
  { key: 'REJECTED', label: 'Rejected' },
  { key: 'SENT_TO_CUSTOMER', label: 'Sent to Customer' },
];

const MyBills = () => {
  const { activeWarehouse } = useContext(WarehouseContext);
  const { refreshNotifications, showToast } = useContext(NotificationContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [bills, setBills] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedBill, setSelectedBill] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);

  const loadBills = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/billing/invoices');
      setBills(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to load your submitted bills.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBills();
    const onLiveNotification = () => loadBills();
    window.addEventListener('notifications:received', onLiveNotification);
    return () => window.removeEventListener('notifications:received', onLiveNotification);
  }, []);

  useEffect(() => {
    const billIdParam = searchParams.get('billId');
    if (!billIdParam) return;
    let active = true;
    api
      .get(`/billing/invoices/${billIdParam}`)
      .then((res) => {
        if (active && res.data) {
          setSelectedBill(res.data);
        }
      })
      .catch((err) => {
        if (active) {
          showToast('error', err.response?.data?.error || 'Could not open requested bill.');
        }
      });
    return () => {
      active = false;
    };
  }, [searchParams]);

  const counts = useMemo(() => {
    const map = { ALL: bills.length, PENDING_APPROVAL: 0, APPROVED: 0, REJECTED: 0, SENT_TO_CUSTOMER: 0 };
    bills.forEach((b) => {
      const st = b.approval_status || 'PENDING_APPROVAL';
      if (map[st] !== undefined) map[st] += 1;
    });
    return map;
  }, [bills]);

  const filteredBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills.filter((b) => {
      const statusOk = statusFilter === 'ALL' || b.approval_status === statusFilter;
      if (!statusOk) return false;
      if (!q) return true;
      return (
        String(b.invoice_number || '').toLowerCase().includes(q) ||
        String(b.customer_name || '').toLowerCase().includes(q) ||
        String(b.customer_phone || '').toLowerCase().includes(q)
      );
    });
  }, [bills, statusFilter, search]);

  const openBillDetails = async (bill) => {
    try {
      const { data } = await api.get(`/billing/invoices/${bill.id}`);
      setSelectedBill(data);
    } catch {
      setSelectedBill(bill);
    }
  };

  const handleBillUpdated = async (updatedInv) => {
    setSelectedBill(updatedInv);
    await loadBills();
    await refreshNotifications();
  };

  const handleEditRejected = (bill) => {
    setSelectedBill(null);
    navigate(`/pos?editBillId=${bill.id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F6F4EF]">My Submitted Bills</h2>
          <p className="text-sm text-[#A3A8B4]">
            Track Admin approval status, fix rejected bills, and send approved bills to customers.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={loadBills} className="btn-outline text-xs py-2 px-3">
            <RotateCcw size={14} /> Refresh
          </button>
          <Link to="/pos" className="btn-primary text-xs py-2 px-3.5">
            <ShoppingCart size={14} /> Create New Bill
          </Link>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STAFF_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
              statusFilter === tab.key
                ? 'bg-[#E5C158] text-[#0D0E11] border-[#E5C158] shadow-sm'
                : 'bg-[#1C1F26] text-[#A3A8B4] border-[#E5C158]/20 hover:border-[#E5C158]/50 hover:text-[#F6F4EF]'
            }`}
          >
            {tab.label} ({counts[tab.key] || 0})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="card-container p-4">
        <div className="relative max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A3A8B4]" />
          <input
            type="text"
            placeholder="Search by bill number, customer name, or phone..."
            className="input-field pl-9 py-2 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Bills List */}
      {loading ? (
        <div className="card-container py-16 text-center text-sm text-[#A3A8B4]">
          Loading your bills...
        </div>
      ) : filteredBills.length === 0 ? (
        <div className="card-container py-16 text-center">
          <FileCheck2 size={36} className="mx-auto text-[#E5C158]/50 mb-3" />
          <p className="text-sm font-semibold text-[#F6F4EF]">No submitted bills match this view</p>
          <p className="text-xs text-[#A3A8B4] mt-1">Create a bill from Live POS Billing to submit it to Admin.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredBills.map((bill) => {
            const st = bill.approval_status || 'PENDING_APPROVAL';
            return (
              <div
                key={bill.id}
                className="card-container p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-bold text-base text-[#E5C158]">{bill.invoice_number}</span>
                    <ApprovalStatusBadge status={st} />
                    {bill.submission_count > 1 && (
                      <span className="text-[11px] font-semibold bg-[#15181E] border border-[#E5C158]/20 text-[#A3A8B4] px-2 py-0.5 rounded-full">
                        Resubmitted ({bill.submission_count}x)
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-semibold text-[#F6F4EF]">
                    Customer: {bill.customer_name || 'Walk-in Guest'}
                    {bill.customer_phone ? ` • ${bill.customer_phone}` : ''}
                  </p>
                  <p className="text-xs text-[#A3A8B4]">
                    Submitted: {new Date(bill.submitted_at || bill.created_at).toLocaleString('en-IN')} •{' '}
                    {(bill.items || []).length} item(s) • Total:{' '}
                    <strong className="text-[#E5C158]">{formatMoney(bill.net_amount ?? bill.grand_total)}</strong>
                  </p>

                  {st === 'REJECTED' && bill.rejection_reason && (
                    <div className="mt-2 bg-red-500/15 border border-red-400/35 rounded-lg px-3 py-2 text-xs text-red-200 flex items-start gap-2">
                      <AlertTriangle size={14} className="shrink-0 mt-0.5 text-red-300" />
                      <div>
                        <strong className="font-bold text-red-300">Admin Rejection Reason:</strong> {bill.rejection_reason}
                      </div>
                    </div>
                  )}

                  {st === 'SENT_TO_CUSTOMER' && bill.sent_to_customer_at && (
                    <p className="text-xs text-sky-300 font-medium">
                      Sent to customer on {new Date(bill.sent_to_customer_at).toLocaleString('en-IN')}
                      {bill.sent_channel ? ` via ${bill.sent_channel.replace(/_/g, ' ')}` : ''}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openBillDetails(bill)}
                    className="btn-outline text-xs py-1.5 px-3"
                  >
                    <Eye size={14} /> Details & History
                  </button>

                  {st === 'REJECTED' && (
                    <button
                      type="button"
                      onClick={() => handleEditRejected(bill)}
                      className="bg-[#E5C158] hover:bg-[#F0D175] text-[#0D0E11] font-bold text-xs py-1.5 px-3.5 rounded-lg inline-flex items-center gap-1.5 transition"
                    >
                      <Edit3 size={14} /> Edit & Resubmit
                    </button>
                  )}

                  {st === 'APPROVED' && (
                    <button
                      type="button"
                      onClick={() => openBillDetails(bill)}
                      className="bg-sky-500 hover:bg-sky-400 text-[#0D0E11] font-bold text-xs py-1.5 px-3.5 rounded-lg inline-flex items-center gap-1.5 transition"
                    >
                      <Send size={14} /> Send to Customer
                    </button>
                  )}

                  {st === 'PENDING_APPROVAL' && (
                    <span
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#A3A8B4] bg-[#15181E] border border-[#E5C158]/20 px-3 py-1.5 rounded-lg cursor-not-allowed"
                      title="Cannot send bill before Admin approval"
                    >
                      <Lock size={13} /> Awaiting Approval
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BillDetailModal
        invoice={selectedBill}
        onClose={() => {
          setSelectedBill(null);
          if (searchParams.get('billId')) setSearchParams({});
        }}
        onUpdated={handleBillUpdated}
        onPreviewTaxInvoice={(inv) => setPreviewInvoice(inv)}
        onEditRejected={handleEditRejected}
      />

      <BillModal
        invoice={previewInvoice}
        warehouse={activeWarehouse}
        onClose={() => setPreviewInvoice(null)}
      />
    </div>
  );
};

export default MyBills;
