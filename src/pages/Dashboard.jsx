import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { WarehouseContext } from '../context/WarehouseContext';
import BillModal from '../components/BillModal';
import {
  IndianRupee,
  TrendingUp,
  Receipt,
  Package,
  Warehouse as WarehouseIcon,
  BadgeIndianRupee,
  AlertTriangle,
  Award,
  Calendar,
  ShoppingCart,
  Eye,
  RotateCcw,
} from 'lucide-react';

const formatMoney = (value) =>
  `₹${parseFloat(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const RevenueChart = ({ data }) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-[#64748B] text-sm border border-dashed border-[#E5E7EB] rounded-xl bg-[#F8FAF9]">
        <TrendingUp size={28} className="mb-2 text-[#15803D]" />
        No billing activity found for the selected period.
      </div>
    );
  }

  const maxValue = Math.max(100, ...data.map((d) => Math.max(d.revenue, d.profit)));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-end gap-4 text-xs font-semibold text-[#111827]">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#15803D] inline-block" />
          Revenue
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-[#10B981] inline-block" />
          Net Profit
        </span>
      </div>

      <div className="relative h-64 flex items-end gap-2 pt-8 pb-2 px-2 border-b border-[#E5E7EB] overflow-x-auto">
        {data.map((item, idx) => {
          const revHeight = Math.max(4, Math.round((item.revenue / maxValue) * 180));
          const profHeight = Math.max(item.profit > 0 ? 4 : 0, Math.round((Math.max(0, item.profit) / maxValue) * 180));
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={item.bucket}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 min-w-[44px] flex flex-col items-center justify-end relative group cursor-pointer"
            >
              {isHovered && (
                <div className="absolute -top-2 -translate-y-full z-10 bg-white border border-[#E5E7EB] text-[#111827] text-[11px] rounded-lg px-2.5 py-1.5 shadow-xl whitespace-nowrap pointer-events-none">
                  <div className="font-bold text-[#15803D]">{item.label}</div>
                  <div>Revenue: {formatMoney(item.revenue)}</div>
                  <div className="text-[#10B981] font-bold">Profit: {formatMoney(item.profit)}</div>
                  <div className="text-[#64748B]">{item.bills} bill(s)</div>
                </div>
              )}
              <div className="flex items-end gap-1 h-[185px]">
                <div
                  style={{ height: `${revHeight}px` }}
                  className="w-4 bg-[#15803D] hover:bg-[#166534] rounded-t transition-all"
                />
                <div
                  style={{ height: `${profHeight}px` }}
                  className="w-4 bg-[#10B981] hover:bg-[#059669] rounded-t transition-all"
                />
              </div>
              <span className="text-[11px] font-medium text-[#64748B] mt-2 truncate max-w-[60px]" title={item.label}>
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { activeWarehouse } = useContext(WarehouseContext);

  const [summary, setSummary] = useState({});
  const [analytics, setAnalytics] = useState({
    period_summary: {},
    chart_data: [],
    best_selling: [],
    low_stock_products: [],
    recent_transactions: [],
  });
  const [period, setPeriod] = useState('daily');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewInvoice, setViewInvoice] = useState(null);

  useEffect(() => {
    if (activeWarehouse) {
      fetchDashboardData();
    }
  }, [activeWarehouse, period, startDate, endDate]);

  useEffect(() => {
    const onLiveNotification = () => {
      if (activeWarehouse) fetchDashboardData();
    };
    window.addEventListener('notifications:received', onLiveNotification);
    return () => window.removeEventListener('notifications:received', onLiveNotification);
  }, [activeWarehouse, period, startDate, endDate]);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({
        warehouse_id: String(activeWarehouse.id),
        period,
      });
      if (startDate && endDate) {
        params.append('start_date', startDate);
        params.append('end_date', endDate);
      }

      const [sumRes, anaRes] = await Promise.all([
        api.get(`/billing/summary?warehouse_id=${activeWarehouse.id}`),
        api.get(`/billing/analytics?${params.toString()}`),
      ]);
      setSummary(sumRes.data);
      setAnalytics(anaRes.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  const resetDateFilter = () => {
    setStartDate('');
    setEndDate('');
  };

  if (!activeWarehouse) {
    return (
      <div className="card-container text-center py-12 text-[#64748B]">
        Loading warehouse workspace...
      </div>
    );
  }

  const kpiCards = [
    {
      label: "Today's Total Sales",
      value: formatMoney(summary.todays_total_sales),
      sub: 'Gross billed items today',
      icon: ShoppingCart,
      iconBg: 'bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]',
      valueClass: 'text-[#111827]',
    },
    {
      label: "Today's Income / Revenue",
      value: formatMoney(summary.todays_revenue),
      sub: `Today's profit: ${formatMoney(summary.todays_profit)}`,
      icon: IndianRupee,
      iconBg: 'bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]',
      valueClass: 'text-[#15803D]',
    },
    {
      label: "Today's Number of Bills",
      value: summary.todays_bill_count || 0,
      sub: `${summary.total_completed_bills || 0} total bills all-time`,
      icon: Receipt,
      iconBg: 'bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]',
      valueClass: 'text-[#111827]',
    },
    {
      label: 'Total Products',
      value: summary.total_products || 0,
      sub: `${summary.low_stock_count || 0} low stock • ${summary.out_of_stock_count || 0} out`,
      icon: Package,
      iconBg: 'bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]',
      valueClass: 'text-[#111827]',
    },
    {
      label: 'Total Inventory Value',
      value: formatMoney(summary.inventory_buy_value),
      sub: `Retail value: ${formatMoney(summary.inventory_sell_value)}`,
      icon: WarehouseIcon,
      iconBg: 'bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]',
      valueClass: 'text-[#111827]',
    },
    {
      label: 'Net Profit Earned',
      value: formatMoney(summary.net_profit_earned),
      sub: 'Calculated from cost vs sale price',
      icon: BadgeIndianRupee,
      iconBg: 'bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]',
      valueClass: 'text-[#15803D]',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Business Dashboard</h2>
          <p className="text-sm text-[#4B5563]">
            Live sales, profit, and inventory status for{' '}
            <span className="font-semibold text-[#15803D]">{activeWarehouse.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/products" className="btn-outline text-sm py-2">
            <Package size={16} />
            Manage Products
          </Link>
          <Link to="/pos" className="btn-primary text-sm py-2">
            <ShoppingCart size={16} />
            Open POS Billing
          </Link>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-semibold">
          {error}
        </div>
      )}

      {summary.pending_approval_count > 0 && (
        <div className="bg-[#DCFCE7] border border-[#BBF7D0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="text-sm text-[#14532D]">
            <strong className="text-[#15803D]">{summary.pending_approval_count}</strong> staff bill(s) waiting for Admin approval.
          </div>
          <Link
            to="/admin/approvals"
            className="bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg transition"
          >
            Review Pending Bills
          </Link>
        </div>
      )}

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpiCards.map((card) => (
          <div key={card.label} className="card-container flex items-start justify-between gap-4 hover:border-emerald-300 transition">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                {card.label}
              </p>
              <p className={`text-2xl font-bold mt-1.5 truncate ${card.valueClass}`}>{card.value}</p>
              <p className="text-xs text-[#64748B] mt-1 truncate">{card.sub}</p>
            </div>
            <div className={`p-3 rounded-xl shrink-0 ${card.iconBg}`}>
              <card.icon size={22} />
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Filter + Revenue Chart */}
      <div className="card-container space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E5E7EB] pb-4">
          <div>
            <h3 className="text-base font-bold text-[#111827]">Sales & Revenue Analytics</h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Daily, weekly, and monthly revenue & profit from completed invoices
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex bg-[#F8FAF9] border border-[#E5E7EB] p-1 rounded-lg">
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize transition ${
                    period === p
                      ? 'bg-[#15803D] text-white shadow-xs font-bold'
                      : 'text-[#64748B] hover:text-[#111827]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5 bg-[#F8FAF9] border border-[#E5E7EB] rounded-lg px-2.5 py-1 text-xs">
              <Calendar size={14} className="text-[#15803D]" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-transparent text-[#111827] focus:outline-none"
                title="Start Date"
              />
              <span className="text-[#64748B]">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-transparent text-[#111827] focus:outline-none"
                title="End Date"
              />
              {(startDate || endDate) && (
                <button
                  type="button"
                  onClick={resetDateFilter}
                  className="text-[#64748B] hover:text-[#15803D] ml-1"
                  title="Reset dates"
                >
                  <RotateCcw size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Period Summary Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-[#F8FAF9] rounded-lg p-3 border border-[#E5E7EB]">
            <p className="text-[11px] font-semibold uppercase text-[#64748B]">Period Revenue</p>
            <p className="text-lg font-bold text-[#15803D] mt-0.5">
              {formatMoney(analytics.period_summary?.total_revenue)}
            </p>
          </div>
          <div className="bg-[#F8FAF9] rounded-lg p-3 border border-[#E5E7EB]">
            <p className="text-[11px] font-semibold uppercase text-[#64748B]">Period Net Profit</p>
            <p className="text-lg font-bold text-[#10B981] mt-0.5">
              {formatMoney(analytics.period_summary?.total_profit)}
            </p>
          </div>
          <div className="bg-[#F8FAF9] rounded-lg p-3 border border-[#E5E7EB]">
            <p className="text-[11px] font-semibold uppercase text-[#64748B]">Bills in Period</p>
            <p className="text-lg font-bold text-[#111827] mt-0.5">
              {analytics.period_summary?.bill_count || 0}
            </p>
          </div>
          <div className="bg-[#F8FAF9] rounded-lg p-3 border border-[#E5E7EB]">
            <p className="text-[11px] font-semibold uppercase text-[#64748B]">Avg. Bill Value</p>
            <p className="text-lg font-bold text-[#111827] mt-0.5">
              {formatMoney(analytics.period_summary?.avg_bill_value)}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-sm font-medium text-[#64748B]">
            Loading sales analytics...
          </div>
        ) : (
          <RevenueChart data={analytics.chart_data} />
        )}
      </div>

      {/* Best-Selling Products & Low-Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-container p-0 overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#F8FAF9] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award size={18} className="text-[#15803D]" />
              <h3 className="font-bold text-[#111827] text-sm">Best-Selling Products</h3>
            </div>
            <span className="text-xs text-[#64748B]">Top {analytics.best_selling?.length || 0}</span>
          </div>
          <div className="overflow-x-auto flex-1">
            {analytics.best_selling?.length > 0 ? (
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAF9] text-xs uppercase text-[#64748B] border-b border-[#E5E7EB]">
                  <tr>
                    <th className="py-2.5 px-4">Product</th>
                    <th className="py-2.5 px-3 text-center">Sold</th>
                    <th className="py-2.5 px-4 text-right">Revenue</th>
                    <th className="py-2.5 px-4 text-right">Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {analytics.best_selling.map((p, idx) => (
                    <tr key={`${p.product_id || idx}-${p.item_title}`} className="hover:bg-[#F4FBF7]">
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-[#111827]">{p.item_title}</div>
                        {p.code && <div className="text-[11px] text-[#64748B]">Code: {p.code}</div>}
                      </td>
                      <td className="py-2.5 px-3 text-center font-semibold text-[#111827]">{p.units_sold}</td>
                      <td className="py-2.5 px-4 text-right text-[#15803D] font-medium">{formatMoney(p.total_revenue)}</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-[#10B981]">
                        {formatMoney(p.total_profit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-12 text-center text-sm text-[#64748B]">
                No product sales recorded in this period.
              </div>
            )}
          </div>
        </div>

        <div className="card-container p-0 overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#F8FAF9] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-[#15803D]" />
              <h3 className="font-bold text-[#111827] text-sm">Low-Stock Product Alerts</h3>
            </div>
            <Link to="/products" className="text-xs font-semibold text-[#15803D] hover:underline">
              Restock Items →
            </Link>
          </div>
          <div className="overflow-y-auto max-h-[340px] flex-1">
            {analytics.low_stock_products?.length > 0 ? (
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F8FAF9] text-xs uppercase text-[#64748B] border-b border-[#E5E7EB] sticky top-0">
                  <tr>
                    <th className="py-2.5 px-4">Product</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-4 text-right">Available</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E7EB]">
                  {analytics.low_stock_products.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F4FBF7]">
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-[#111827]">{p.title}</div>
                        <div className="text-[11px] text-[#64748B]">Code: {p.code || `#${p.id}`}</div>
                      </td>
                      <td className="py-2.5 px-3 text-xs text-[#64748B]">{p.category}</td>
                      <td className="py-2.5 px-4 text-right">
                        <span
                          className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full ${
                            p.stock_quantity <= 0
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-[#DCFCE7] text-[#14532D] border border-[#BBF7D0]'
                          }`}
                        >
                          {p.stock_quantity <= 0 ? 'Out of stock (0)' : `${p.stock_quantity} left`}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-12 text-center text-sm font-semibold text-[#10B981]">
                All products have healthy stock levels (&gt; 10 units).
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card-container p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E7EB] bg-[#F8FAF9] flex items-center justify-between">
          <div>
            <h3 className="font-bold text-[#111827] text-sm">Recent Transactions</h3>
            <p className="text-xs text-[#64748B]">Click any invoice to view, print, or download PDF</p>
          </div>
          <span className="text-xs text-[#64748B]">
            Showing {analytics.recent_transactions?.length || 0} bills
          </span>
        </div>

        <div className="overflow-x-auto">
          {analytics.recent_transactions?.length > 0 ? (
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8FAF9] text-xs uppercase text-[#64748B] border-b border-[#E5E7EB]">
                <tr>
                  <th className="py-3 px-4">Bill No</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-3 text-center">Items</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Profit</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {analytics.recent_transactions.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F4FBF7]">
                    <td className="py-3 px-4 font-semibold text-[#15803D]">{inv.invoice_number}</td>
                    <td className="py-3 px-4 text-xs text-[#64748B]">
                      {new Date(inv.created_at).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#111827]">{inv.customer_name || 'Walk-in Guest'}</div>
                      {inv.customer_phone && (
                        <div className="text-xs text-[#64748B]">{inv.customer_phone}</div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-center text-[#64748B]">{inv.items?.length || 0}</td>
                    <td className="py-3 px-4 text-right font-semibold text-[#15803D]">
                      {formatMoney(inv.grand_total)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#10B981]">
                      +{formatMoney(inv.total_profit)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setViewInvoice(inv)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#15803D] hover:underline"
                      >
                        <Eye size={14} />
                        View / Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="py-12 text-center text-sm text-[#64748B]">
              No transactions found for the selected filter.
            </div>
          )}
        </div>
      </div>

      <BillModal
        invoice={viewInvoice}
        warehouse={activeWarehouse}
        onClose={() => setViewInvoice(null)}
      />
    </div>
  );
};

export default Dashboard;
