import React, { useEffect, useState } from 'react';
import api from '../api';
import { Save, Upload, Trash2, CheckCircle2, AlertCircle, Building2, Landmark, FileText } from 'lucide-react';

const GSTIN_REGEX = /^[0-9A-Za-z]{15}$/;
const IFSC_REGEX = /^[A-Za-z]{4}0[0-9A-Za-z]{6}$/;

const EMPTY_SETTINGS = {
  business_name: '',
  logo_url: '',
  address: '',
  city_state_pin: '',
  mobile: '',
  email: '',
  gstin: '',
  bank_holder: '',
  bank_account_no: '',
  bank_ifsc: '',
  bank_micr: '',
  bank_name: '',
  bank_branch: '',
  invoice_footer: '',
  signature_name: '',
  paper_orientation: 'landscape',
  gst_enabled: true,
};

const InvoiceSettings = () => {
  const [form, setForm] = useState(EMPTY_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: '', text: '' });

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => {
        setForm({ ...EMPTY_SETTINGS, ...res.data, logo_url: res.data.logo_url || '' });
      })
      .catch((err) => {
        setStatus({ type: 'error', text: err.response?.data?.error || 'Failed to load settings' });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setStatus({ type: '', text: '' });

    const cleanGstin = String(form.gstin || '').trim().toUpperCase();
    const cleanIfsc = String(form.bank_ifsc || '').trim().toUpperCase();

    if (cleanGstin && !GSTIN_REGEX.test(cleanGstin)) {
      setStatus({ type: 'error', text: 'GST Number (GSTIN) must be exactly 15 alphanumeric characters.' });
      return;
    }
    if (cleanIfsc && !IFSC_REGEX.test(cleanIfsc)) {
      setStatus({ type: 'error', text: 'IFSC Code must be 11 characters (e.g., HDFC0001234).' });
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.put('/settings', {
        ...form,
        gstin: cleanGstin,
        bank_ifsc: cleanIfsc,
      });
      setForm({ ...EMPTY_SETTINGS, ...data, logo_url: data.logo_url || '' });
      setStatus({ type: 'success', text: 'Business & invoice settings saved successfully.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.error || 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="card-container text-center py-12 text-[#A3A8B4]">Loading invoice settings...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold text-[#F6F4EF]">Business & Invoice Settings</h2>
        <p className="text-sm text-[#A3A8B4]">
          Configure shop profile, GSTIN, bank details, signature, footer, and A4 paper layout for Tax Invoices.
        </p>
      </div>

      {status.text && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm flex items-center gap-2 ${
            status.type === 'error'
              ? 'bg-red-500/15 border-red-400/35 text-red-300'
              : 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
          }`}
        >
          {status.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{status.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Business Profile */}
        <div className="card-container space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E5C158]/20 pb-3">
            <Building2 size={18} className="text-[#E5C158]" />
            <h3 className="font-bold text-[#F6F4EF] text-sm">Business Profile (FROM Header)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Business Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Balamurugan Supermarket"
                value={form.business_name}
                onChange={(e) => setForm({ ...form, business_name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">GST Number (15 chars, optional)</label>
              <input
                type="text"
                maxLength={15}
                className="input-field uppercase"
                placeholder="e.g., 33ABCDE1234F1Z5"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Address</label>
              <input
                type="text"
                className="input-field"
                placeholder="Street, building, landmark"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">City / State / PIN</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g., Chennai, Tamil Nadu - 600001"
                value={form.city_state_pin}
                onChange={(e) => setForm({ ...form, city_state_pin: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Mobile</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Phone number"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Email (Optional)</label>
                <input
                  type="email"
                  className="input-field"
                  placeholder="shop@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Business Logo (Optional)</label>
              <div className="flex items-center gap-4">
                {form.logo_url && (
                  <img
                    src={form.logo_url}
                    alt="Business Logo"
                    className="w-14 h-14 object-contain border border-[#E5C158]/30 rounded-lg bg-white p-1"
                  />
                )}
                <label className="btn-outline text-xs cursor-pointer">
                  <Upload size={14} /> Upload Logo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onloadend = () => setForm({ ...form, logo_url: reader.result });
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {form.logo_url && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, logo_url: '' })}
                    className="text-xs text-red-400 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 size={13} /> Remove Logo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bank Details */}
        <div className="card-container space-y-4">
          <div className="border-b border-[#E5C158]/20 pb-3">
            <div className="flex items-center gap-2">
              <Landmark size={18} className="text-[#E5C158]" />
              <h3 className="font-bold text-[#F6F4EF] text-sm">Bank Details (Optional)</h3>
            </div>
            <p className="text-xs text-[#A3A8B4] mt-0.5">
              Only configured fields appear on the invoice. If all bank fields are empty, the Bank Details box is hidden.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Account Holder Name</label>
              <input
                type="text"
                className="input-field"
                value={form.bank_holder}
                onChange={(e) => setForm({ ...form, bank_holder: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Account No.</label>
              <input
                type="text"
                className="input-field"
                value={form.bank_account_no}
                onChange={(e) => setForm({ ...form, bank_account_no: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">IFSC Code (11 chars)</label>
              <input
                type="text"
                maxLength={11}
                className="input-field uppercase"
                placeholder="e.g., HDFC0001234"
                value={form.bank_ifsc}
                onChange={(e) => setForm({ ...form, bank_ifsc: e.target.value.toUpperCase() })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">MICR Code</label>
              <input
                type="text"
                className="input-field"
                value={form.bank_micr}
                onChange={(e) => setForm({ ...form, bank_micr: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Bank Name</label>
              <input
                type="text"
                className="input-field"
                value={form.bank_name}
                onChange={(e) => setForm({ ...form, bank_name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Branch</label>
              <input
                type="text"
                className="input-field"
                value={form.bank_branch}
                onChange={(e) => setForm({ ...form, bank_branch: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Invoice Layout, Signature & Footer */}
        <div className="card-container space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E5C158]/20 pb-3">
            <FileText size={18} className="text-[#E5C158]" />
            <h3 className="font-bold text-[#F6F4EF] text-sm">Invoice Format, Signature & Paper Size</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Authorised Signatory Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="Defaults to Business Name if left blank"
                value={form.signature_name}
                onChange={(e) => setForm({ ...form, signature_name: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Default Paper Size / Orientation</label>
              <select
                className="input-field"
                value={form.paper_orientation}
                onChange={(e) => setForm({ ...form, paper_orientation: e.target.value })}
              >
                <option value="landscape">A4 Landscape (297 × 210 mm)</option>
                <option value="portrait">A4 Portrait (210 × 297 mm)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#A3A8B4] mb-1">Invoice Footer Line (Optional)</label>
              <input
                type="text"
                className="input-field"
                placeholder="Empty by default"
                value={form.invoice_footer}
                onChange={(e) => setForm({ ...form, invoice_footer: e.target.value })}
              />
            </div>

            <div className="flex items-center pt-5">
              <label className="inline-flex items-center gap-2 text-sm text-[#A3A8B4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.gst_enabled)}
                  onChange={(e) => setForm({ ...form, gst_enabled: e.target.checked })}
                  className="rounded border-[#E5C158]/40 bg-[#111318] text-[#E5C158] focus:ring-[#E5C158]"
                />
                <span>Enable GST Columns & GST Summary on Invoices (13-column layout)</span>
              </label>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary px-6 py-2.5 text-sm">
            <Save size={16} />
            {saving ? 'Saving Settings...' : 'Save Invoice Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default InvoiceSettings;
