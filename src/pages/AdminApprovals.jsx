import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  ClipboardList,
  Calendar,
  Filter,
} from 'lucide-react';

const formatMoney = (val) =>
  `₹${parseFloat(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const STATUS_TABS = [
  { key: 'PENDING_APPROVAL', label: 'Pending Approval', icon: Clock, accent: 'amber' },
  { key: 'APPROVED', label: 'Approved', icon: CheckCircle2, accent: 'emerald' },
  { key: 'REJECTED', label: 'Rejected', icon: XCircle, accent: 'red' },
  { key: 'SENT_TO_CUSTOMER', label: 'Sent to Customer', icon: Send, accent: 'blue' },
  { key: 'ALL', label: 'All Bills', icon: ClipboardList, accent: 'slate' },
];

const AdminApprovals = () => {
  const { activeWarehouse } = useContext(WarehouseContext);
  const { refreshNotifications, showToast } = useContext(NotificationContext);
  const [searchParams, setSearchParams] = useSearchParams();

  const [bills, setBills] = useState([]);
  const [allBillsForCounts, setAllBillsForCounts] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [statusFilter, setStatusFilter] = useState('PENDING_APPROVAL');
  const [search, setSearch] = useState('');
  const [staffFilter, setStaffFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedBill, setSelectedBill] = useState(null);
  const [previewInvoice, setPreviewInvoice] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'ALL') params.set('approval_status', statusFilter);
      if (staffFilter) params.set('staff_id', staffFilter);
      if (startDate && endDate) {
        params.set('start_date', startDate);
        params.set('end_date', endDate);
      }

      const [filteredRes, allRes, staffRes] = await Promise.all([
        api.get(`/billing/invoices?${params.toString()}`),
        api.get('/billing/invoices'),
        api.get('/staff').catch(() => ({ data: [] })),
      ]);

      setBills(Array.isArray(filteredRes.data) ? filteredRes.data : []);
      setAllBillsForCounts(Array.isArray(allRes.data) ? allRes.data : []);
      setStaffList(Array.isArray(staffRes.data) ? staffRes.data : []);
    } catch (err) {
      showToast('error', err.response?.data?.error || 'Failed to load bill approvals.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const onLiveNotification = () => loadData();
    window.addEventListener('notifications:received', onLiveNotification);
    return () => window.removeEventListener('notifications:received', onLiveNotification);
  }, [statusFilter, staffFilter, startDate, endDate]);

  // Deep-link from notification: /admin/approvals?billId=123
  useEffect(() => {
    const billIdParam = searchParams.get('billId');
    if (!billIdParam) return;
    let active = true;
    api
      .get(`/billing/invoices/${billIdParam}`)
      .then((res) => {
        if (active && res.data) {
          setSelectedBill(res.data);
          if (res.data.approval_status && statusFilter !== 'ALL') {
            setStatusFilter(res.data.approval_status);
          }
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
    const map = {
      ALL: allBillsForCounts.length,
      PENDING_APPROVAL: 0,
      APPROVED: 0,
      REJECTED: 0,
      SENT_TO_CUSTOMER: 0,
    };
    allBillsForCounts.forEach((b) => {
      const st = b.approval_status || 'APPROVED';
      if (map[st] !== undefined) map[st] += 1;
    });
    return map;
  }, [allBillsForCounts]);

  const displayedBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return bills;
    return bills.filter(
      (b) =>
        String(b.invoice_number || '').toLowerCase().includes(q) ||
        String(b.customer_name || '').toLowerCase().includes(q) ||
        String(b.customer_phone || '').toLowerCase().includes(q) ||
        String(b.created_by_name || '').toLowerCase().includes(q)
    );
  }, [bills, search]);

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
    await loadData();
    await refreshNotifications();
  };

  const resetFilters = () => {
    setSearch('');
    setStaffFilter('');
    setStartDate('');
    setEndDate('');
    setStatusFilter('PENDING_APPROVAL');
    if (searchParams.get('billId')) setSearchParams({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F6F4EF]">Admin Bill Approval Queue</h2>
          <p className="text-sm text-[#A3A8B4]">
            Review staff-submitted bills, inspect itemized GST details, approve stock deductions, or reject with reasons.
          </p>
        </div>
        <button type="button" onClick={loadData} className="btn-outline text-xs py-2 px-3 self-start sm:self-auto">
          <RotateCcw size={14} /> Refresh Queue
        </button>
      </div>

      {/* Status Filter Summary Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {STATUS_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`text-left rounded-xl p-3.5 border transition ${
                active
                  ? 'bg-[#1C1F26] border-[#E5C158] ring-2 ring-[#E5C158]/25 shadow-lg'
                  : 'bg-[#1C1F26]/80 border-[#E5C158]/20 hover:border-[#E5C158]/45'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Icon
                  size={16}
                  className={
                    tab.accent === 'amber'
                      ? 'text-[#E5C158]'
                      : tab.accent === 'emerald'
                      ? 'text-emerald-400'
                      : tab.accent === 'red'
                      ? 'text-red-400'
                      : tab.accent === 'blue'
                      ? 'text-sky-400'
                      : 'text-[#A3A8B4]'
                  }
                />
                <span className="text-lg font-bold text-[#F6F4EF]">{counts[tab.key] || 0}</span>
              </div>
              <p className="text-xs font-semibold text-[#A3A8B4] mt-1.5 truncate">{tab.label}</p>
            </button>
          );
        })}
      </div>

      {/* Search & Filters Bar */}
      <div className="card-container p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-4 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A3A8B4]" />
            <input
              type="text"
              placeholder="Search bill #, customer, phone, or staff..."
              className="input-field pl-9 py-2 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="lg:col-span-3 flex items-center gap-2">
            <Filter size={15} className="text-[#E5C158] shrink-0" />
            <select
              className="input-field py-2 text-sm"
              value={staffFilter}
              onChange={(e) => setStaffFilter(e.target.value)}
            >
              <option value="">All Staff Members</option>
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.role})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex items-center gap-1.5">
            <Calendar size={15} className="text-[#E5C158] shrink-0" />
            <input
              type="date"
              className="input-field py-2 text-xs"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              title="From date"
            />
          </div>

          <div className="lg:col-span-2">
            <input
              type="date"
              className="input-field py-2 text-xs"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              title="To date"
            />
          </div>

          <div className="lg:col-span-1 flex justify-end">
            <button type="button" onClick={resetFilters} className="btn-outline text-xs py-2 px-3 w-full">
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Bills List */}
      <div className="card-container overflow-hidden p-0">
        {loading ? (
          <div className="py-16 text-center text-sm text-[#A3A8B4]">Loading bill approval queue...</div>
        ) : displayedBills.length === 0 ? (
          <div className="py-16 text-center px-4">
            <ClipboardList size={36} className="mx-auto text-[#E5C158]/50 mb-3" />
            <p className="text-sm font-semibold text-[#F6F4EF]">No bills found for this filter</p>
            <p className="text-xs text-[#A3A8B4] mt-1">
              Try switching status tabs or clearing search/date filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#15181E] text-[#A3A8B4] text-xs uppercase border-b border-[#E5C158]/20">
                <tr>
                  <th className="py-3 px-4">Bill #</th>
                  <th className="py-3 px-4">Staff Member</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Submitted</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5C158]/10">
                {displayedBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-[#15181E]/70">
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-[#E5C158]">{bill.invoice_number}</span>
                      <div className="text-[11px] text-[#A3A8B4]">
                        {(bill.items || []).length} item(s) • {bill.payment_method || 'CASH'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-[#F6F4EF]">{bill.created_by_name || 'Admin'}</span>
                      <div className="text-[11px] text-[#A3A8B4]">{bill.created_by_role || 'ADMIN'}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-medium text-[#F6F4EF]">{bill.customer_name || 'Walk-in Guest'}</span>
                      {bill.customer_phone && (
                        <div className="text-[11px] text-[#A3A8B4]">{bill.customer_phone}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#A3A8B4] whitespace-nowrap">
                      {new Date(bill.submitted_at || bill.created_at).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#E5C158] whitespace-nowrap">
                      {formatMoney(bill.net_amount ?? bill.grand_total)}
                    </td>
                    <td className="py-3.5 px-4">
                      <ApprovalStatusBadge status={bill.approval_status || 'APPROVED'} />
                      {bill.approval_status === 'REJECTED' && bill.rejection_reason && (
                        <p className="text-[11px] text-red-300 mt-1 max-w-[200px] truncate" title={bill.rejection_reason}>
                          {bill.rejection_reason}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openBillDetails(bill)}
                        className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
                      >
                        <Eye size={14} /> Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <BillDetailModal
        invoice={selectedBill}
        onClose={() => {
          setSelectedBill(null);
          if (searchParams.get('billId')) setSearchParams({});
        }}
        onUpdated={handleBillUpdated}
        onPreviewTaxInvoice={(inv) => setPreviewInvoice(inv)}
      />

      <BillModal
        invoice={previewInvoice}
        warehouse={activeWarehouse}
        onClose={() => setPreviewInvoice(null)}
      />
    </div>
  );
};

export default AdminApprovals;
