import React from 'react';
import { computeInvoiceDisplayData, paginateInvoiceItems, fmt2, fmtSigned2 } from '../utils/invoiceUtils';

const COL_WIDTHS_GST_LANDSCAPE = [
  '3.5%',  // No
  '25.5%', // Item Name
  '7.5%',  // HSN Code
  '6.5%',  // MRP
  '7.5%',  // Case - Pcs
  '7%',    // Qty
  '4.5%',  // Free
  '7%',    // Rate
  '5.5%',  // Disc. %
  '8.5%',  // Taxable Amount
  '5%',    // GST %
  '6%',    // Net Rate
  '6%',    // Amount
];

const COL_WIDTHS_NONGST_LANDSCAPE = [
  '4%',    // No
  '35%',   // Item Name (widened)
  '8%',    // HSN Code
  '7%',    // MRP
  '8%',    // Case - Pcs
  '7.5%',  // Qty
  '5%',    // Free
  '7.5%',  // Rate
  '6%',    // Disc. %
  '6%',    // Net Rate
  '6%',    // Amount
];

const COL_WIDTHS_GST_PORTRAIT = [
  '3.5%',  // No
  '21%',   // Item Name
  '7.5%',  // HSN Code
  '6.5%',  // MRP
  '7.5%',  // Case - Pcs
  '7%',    // Qty
  '4.5%',  // Free
  '7%',    // Rate
  '5.5%',  // Disc. %
  '9%',    // Taxable Amount
  '5.5%',  // GST %
  '7.5%',  // Net Rate
  '8.5%',  // Amount
];

const COL_WIDTHS_NONGST_PORTRAIT = [
  '4%',    // No
  '31.5%', // Item Name (widened)
  '8%',    // HSN Code
  '7%',    // MRP
  '8%',    // Case - Pcs
  '7.5%',  // Qty
  '5%',    // Free
  '7.5%',  // Rate
  '6%',    // Disc. %
  '7.5%',  // Net Rate
  '8%',    // Amount
];

const TaxInvoiceDocument = ({ invoice, warehouse, settings }) => {
  if (!invoice) return null;

  const data = computeInvoiceDisplayData(invoice, warehouse, settings);
  const isLandscape = data.orientation !== 'portrait';
  const pages = paginateInvoiceItems(data.rows, data.orientation, data.isGstBill);

  const colWidths = isLandscape
    ? (data.isGstBill ? COL_WIDTHS_GST_LANDSCAPE : COL_WIDTHS_NONGST_LANDSCAPE)
    : (data.isGstBill ? COL_WIDTHS_GST_PORTRAIT : COL_WIDTHS_NONGST_PORTRAIT);

  // Page frame dimensions matching A4 Landscape (297x210mm) or Portrait (210x297mm) with 8mm margins
  const pageStyle = isLandscape
    ? { width: '281mm', minHeight: '194mm', height: '194mm' }
    : { width: '194mm', minHeight: '281mm', height: '281mm' };

  const tdBase = {
    borderRight: '1px solid #000',
    padding: '2px 4px',
    verticalAlign: 'top',
    fontSize: isLandscape ? '10.5px' : '9.5px',
    lineHeight: '1.25',
    color: '#000',
  };

  const thBase = {
    borderRight: '1px solid #000',
    borderBottom: '1px solid #000',
    padding: '3px 3px',
    fontWeight: 700,
    fontSize: isLandscape ? '10px' : '9px',
    lineHeight: '1.15',
    color: '#000',
    backgroundColor: '#fff',
    verticalAlign: 'middle',
  };

  return (
    <div className="tax-invoice-root bg-white text-black font-sans">
      {pages.map((page) => {
        const tableAreaHeight = isLandscape
          ? (page.isLast ? '84mm' : '136mm')
          : (page.isLast ? '156mm' : '216mm');

        return (
          <div
            key={page.pageNumber}
            style={{
              ...pageStyle,
              backgroundColor: '#fff',
              color: '#000',
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
              pageBreakAfter: page.isLast ? 'auto' : 'always',
              breakAfter: page.isLast ? 'auto' : 'page',
            }}
            className="tax-invoice-page mx-auto"
          >
            {/* A. Title Row above outer box */}
            <div
              style={{
                textAlign: 'center',
                fontFamily: 'Georgia, "Times New Roman", Times, serif',
                fontWeight: 700,
                fontSize: '15px',
                letterSpacing: '0.5px',
                marginBottom: '3px',
                color: '#000',
              }}
            >
              TAX INVOICE
            </div>

            {/* Outer Border Box */}
            <div
              style={{
                border: '1px solid #000',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                backgroundColor: '#fff',
              }}
            >
              {/* B. Header Box: 50% FROM | 50% TO */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  borderBottom: '1px solid #000',
                  minHeight: isLandscape ? '26mm' : '30mm',
                }}
              >
                {/* LEFT (FROM) */}
                <div
                  style={{
                    borderRight: '1px solid #000',
                    padding: '5px 8px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '8px',
                  }}
                >
                  {data.from.logoUrl && (
                    <img
                      src={data.from.logoUrl}
                      alt="Logo"
                      style={{
                        width: '44px',
                        height: '44px',
                        objectFit: 'contain',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ fontSize: '10.5px', lineHeight: '1.3', color: '#000', flex: 1 }}>
                    {data.from.name && (
                      <div
                        style={{
                          fontFamily: 'Georgia, "Times New Roman", Times, serif',
                          fontWeight: 700,
                          fontSize: '15px',
                          lineHeight: '1.15',
                          marginBottom: '2px',
                        }}
                      >
                        {data.from.name}
                      </div>
                    )}
                    {data.from.address && <div>{data.from.address}</div>}
                    {data.from.cityStatePin && <div>{data.from.cityStatePin}</div>}
                    {(data.from.mobile || data.from.email) && (
                      <div>
                        {data.from.mobile && <span>Mob. : {data.from.mobile}</span>}
                        {data.from.mobile && data.from.email && <span>&nbsp;&nbsp;</span>}
                        {data.from.email && <span>Email: {data.from.email}</span>}
                      </div>
                    )}
                    {data.from.gstin && (
                      <div style={{ fontWeight: 600 }}>GST : {data.from.gstin}</div>
                    )}
                  </div>
                </div>

                {/* RIGHT (TO) */}
                <div
                  style={{
                    padding: '5px 8px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    fontSize: '10.5px',
                    lineHeight: '1.3',
                    color: '#000',
                  }}
                >
                  <div>
                    <div>
                      <span>To.&nbsp;&nbsp;</span>
                      <span style={{ fontWeight: 700, fontSize: '12px' }}>{data.to.name}</span>
                    </div>
                    {data.to.addressLines.map((line, i) => (
                      <div key={i} style={{ paddingLeft: '22px', whiteSpace: 'pre-wrap' }}>
                        {line}
                      </div>
                    ))}
                    {data.to.phone && (
                      <div style={{ paddingLeft: '22px' }}>Mob. : {data.to.phone}</div>
                    )}
                  </div>
                  {data.to.gstin && (
                    <div style={{ textAlign: 'right', fontWeight: 600, marginTop: '3px' }}>
                      GST: {data.to.gstin}
                    </div>
                  )}
                </div>
              </div>

              {/* C. Bill Info Row (3 parts) */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  borderBottom: '1px solid #000',
                  padding: '3px 8px',
                  fontSize: '11px',
                  fontWeight: 600,
                }}
              >
                <div>Bill No. : {data.billNo}</div>
                <div style={{ textAlign: 'center' }}>Date: {data.dateStr}</div>
                <div style={{ textAlign: 'right' }}>Area : {data.area}</div>
              </div>

              {/* D. Product Table */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <table
                  style={{
                    width: '100%',
                    height: tableAreaHeight,
                    borderCollapse: 'collapse',
                    tableLayout: 'fixed',
                  }}
                >
                  <colgroup>
                    {colWidths.map((w, idx) => (
                      <col key={idx} style={{ width: w }} />
                    ))}
                  </colgroup>
                  <thead>
                    <tr>
                      <th style={{ ...thBase, textAlign: 'center' }}>No</th>
                      <th style={{ ...thBase, textAlign: 'left', paddingLeft: '5px' }}>Item Name</th>
                      <th style={{ ...thBase, textAlign: 'center' }}>
                        HSN<br />Code
                      </th>
                      <th style={{ ...thBase, textAlign: 'right' }}>MRP</th>
                      <th style={{ ...thBase, textAlign: 'center' }}>
                        Case -<br />Pcs
                      </th>
                      <th style={{ ...thBase, textAlign: 'right' }}>Qty</th>
                      <th style={{ ...thBase, textAlign: 'right' }}>Free</th>
                      <th style={{ ...thBase, textAlign: 'right' }}>Rate</th>
                      <th style={{ ...thBase, textAlign: 'right' }}>
                        Disc.<br />%
                      </th>
                      {data.isGstBill && (
                        <th style={{ ...thBase, textAlign: 'right' }}>
                          Taxable<br />Amount
                        </th>
                      )}
                      {data.isGstBill && (
                        <th style={{ ...thBase, textAlign: 'right' }}>
                          GST<br />%
                        </th>
                      )}
                      <th style={{ ...thBase, textAlign: 'right' }}>
                        Net<br />Rate
                      </th>
                      <th style={{ ...thBase, textAlign: 'right', borderRight: 'none' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {page.items.map((row) => (
                      <tr key={row.no} style={{ pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                        <td style={{ ...tdBase, textAlign: 'center' }}>{row.no}</td>
                        <td
                          style={{
                            ...tdBase,
                            textAlign: 'left',
                            paddingLeft: '5px',
                            wordBreak: 'break-word',
                            whiteSpace: 'normal',
                          }}
                        >
                          {row.title}
                        </td>
                        <td style={{ ...tdBase, textAlign: 'center' }}>{row.hsn}</td>
                        <td style={{ ...tdBase, textAlign: 'right' }}>{row.mrp}</td>
                        <td style={{ ...tdBase, textAlign: 'center', whiteSpace: 'nowrap' }}>
                          {row.casePcs}
                        </td>
                        <td style={{ ...tdBase, textAlign: 'right', whiteSpace: 'nowrap' }}>
                          {row.qtyText}
                        </td>
                        <td style={{ ...tdBase, textAlign: 'right' }}>{row.free}</td>
                        <td style={{ ...tdBase, textAlign: 'right' }}>{row.rate}</td>
                        <td style={{ ...tdBase, textAlign: 'right' }}>{row.discPct}</td>
                        {data.isGstBill && (
                          <td style={{ ...tdBase, textAlign: 'right' }}>{row.taxableAmount}</td>
                        )}
                        {data.isGstBill && (
                          <td style={{ ...tdBase, textAlign: 'right' }}>{row.gstPct}</td>
                        )}
                        <td style={{ ...tdBase, textAlign: 'right' }}>{row.netRate}</td>
                        <td style={{ ...tdBase, textAlign: 'right', borderRight: 'none' }}>
                          {row.amount}
                        </td>
                      </tr>
                    ))}

                    {/* Filler row extending vertical borders to bottom of table area */}
                    <tr style={{ height: '100%' }}>
                      {colWidths.map((_, idx) => (
                        <td
                          key={idx}
                          style={{
                            ...tdBase,
                            padding: 0,
                            borderRight: idx === colWidths.length - 1 ? 'none' : '1px solid #000',
                          }}
                        >
                          &nbsp;
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Non-final page footer inside box */}
              {!page.isLast && (
                <div
                  style={{
                    borderTop: '1px solid #000',
                    padding: '4px 8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '10.5px',
                    fontWeight: 700,
                  }}
                >
                  <span>Continued....{page.pageNumber}</span>
                  <span>
                    Page {page.pageNumber} of {page.totalPages}
                  </span>
                </div>
              )}

              {/* E. Final Page Summary Block */}
              {page.isLast && (
                <div style={{ borderTop: '1px solid #000' }}>
                  {/* Row 1: Amount in words */}
                  <div
                    style={{
                      borderBottom: '1px solid #000',
                      padding: '3px 8px',
                      fontSize: '10.5px',
                      fontWeight: 600,
                    }}
                  >
                    {data.amountInWords}
                  </div>

                  {/* Row 2: Total Qty, Tot.Case, C.Disc */}
                  <div
                    style={{
                      borderBottom: '1px solid #000',
                      padding: '3px 8px',
                      fontSize: '10.5px',
                      fontWeight: 600,
                      display: 'flex',
                      gap: '24px',
                    }}
                  >
                    <span>Total Qty =&gt; {data.totalQty}</span>
                    <span>Tot.Case =&gt; {data.totalCases}</span>
                    <span>C.Disc. =&gt; {fmt2(data.cashDiscount)}</span>
                  </div>

                  {/* Bottom 3-Column Grid: GST Summary | Bank Details | Totals & Signature */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: isLandscape ? '1.35fr 1fr 1.1fr' : '1.3fr 0.9fr 1.1fr',
                    }}
                  >
                    {/* Left-bottom: GST Summary Table (or empty box if non-GST) */}
                    <div style={{ borderRight: '1px solid #000' }}>
                      {data.isGstBill ? (
                        <table
                          style={{
                            width: '100%',
                            height: '100%',
                            borderCollapse: 'collapse',
                            fontSize: '9.5px',
                          }}
                        >
                          <thead>
                            <tr>
                              <th
                                style={{
                                  borderBottom: '1px solid #000',
                                  borderRight: '1px solid #000',
                                  padding: '2px 4px',
                                  textAlign: 'left',
                                }}
                              >
                                GST
                              </th>
                              <th
                                style={{
                                  borderBottom: '1px solid #000',
                                  borderRight: '1px solid #000',
                                  padding: '2px 4px',
                                  textAlign: 'right',
                                }}
                              >
                                Taxable Amount
                              </th>
                              {data.isInterState ? (
                                <th
                                  style={{
                                    borderBottom: '1px solid #000',
                                    padding: '2px 4px',
                                    textAlign: 'right',
                                  }}
                                >
                                  IGST
                                </th>
                              ) : (
                                <>
                                  <th
                                    style={{
                                      borderBottom: '1px solid #000',
                                      borderRight: '1px solid #000',
                                      padding: '2px 4px',
                                      textAlign: 'right',
                                    }}
                                  >
                                    CGST
                                  </th>
                                  <th
                                    style={{
                                      borderBottom: '1px solid #000',
                                      padding: '2px 4px',
                                      textAlign: 'right',
                                    }}
                                  >
                                    SGST
                                  </th>
                                </>
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {data.gstSlabs.map((slab) => (
                              <tr key={slab.label}>
                                <td
                                  style={{
                                    borderBottom: '1px solid #000',
                                    borderRight: '1px solid #000',
                                    padding: '1.5px 4px',
                                  }}
                                >
                                  {slab.label}
                                </td>
                                <td
                                  style={{
                                    borderBottom: '1px solid #000',
                                    borderRight: '1px solid #000',
                                    padding: '1.5px 4px',
                                    textAlign: 'right',
                                  }}
                                >
                                  {slab.taxable}
                                </td>
                                {data.isInterState ? (
                                  <td
                                    style={{
                                      borderBottom: '1px solid #000',
                                      padding: '1.5px 4px',
                                      textAlign: 'right',
                                    }}
                                  >
                                    {slab.igst}
                                  </td>
                                ) : (
                                  <>
                                    <td
                                      style={{
                                        borderBottom: '1px solid #000',
                                        borderRight: '1px solid #000',
                                        padding: '1.5px 4px',
                                        textAlign: 'right',
                                      }}
                                    >
                                      {slab.cgst}
                                    </td>
                                    <td
                                      style={{
                                        borderBottom: '1px solid #000',
                                        padding: '1.5px 4px',
                                        textAlign: 'right',
                                      }}
                                    >
                                      {slab.sgst}
                                    </td>
                                  </>
                                )}
                              </tr>
                            ))}
                            <tr style={{ fontWeight: 700 }}>
                              <td
                                style={{
                                  borderRight: '1px solid #000',
                                  padding: '2px 4px',
                                }}
                              >
                                TOTAL
                              </td>
                              <td
                                style={{
                                  borderRight: '1px solid #000',
                                  padding: '2px 4px',
                                  textAlign: 'right',
                                }}
                              >
                                {data.gstTotals.taxable > 0 ? fmt2(data.gstTotals.taxable) : ''}
                              </td>
                              {data.isInterState ? (
                                <td style={{ padding: '2px 4px', textAlign: 'right' }}>
                                  {data.gstTotals.igst > 0 ? fmt2(data.gstTotals.igst) : ''}
                                </td>
                              ) : (
                                <>
                                  <td
                                    style={{
                                      borderRight: '1px solid #000',
                                      padding: '2px 4px',
                                      textAlign: 'right',
                                    }}
                                  >
                                    {data.gstTotals.cgst > 0 ? fmt2(data.gstTotals.cgst) : ''}
                                  </td>
                                  <td style={{ padding: '2px 4px', textAlign: 'right' }}>
                                    {data.gstTotals.sgst > 0 ? fmt2(data.gstTotals.sgst) : ''}
                                  </td>
                                </>
                              )}
                            </tr>
                          </tbody>
                        </table>
                      ) : (
                        <div style={{ padding: '6px 8px', fontSize: '9.5px' }} />
                      )}
                    </div>

                    {/* Middle-bottom: BANK DETAILS (hidden if empty) */}
                    <div
                      style={{
                        borderRight: '1px solid #000',
                        padding: '4px 6px',
                        fontSize: '9.5px',
                        lineHeight: '1.35',
                      }}
                    >
                      {data.hasBankDetails && (
                        <div>
                          <div style={{ fontWeight: 700, textDecoration: 'underline', marginBottom: '2px' }}>
                            BANK DETAILS
                          </div>
                          {data.bank.bankName && (
                            <div>
                              <span style={{ fontWeight: 600 }}>Bank :</span> {data.bank.bankName}
                            </div>
                          )}
                          {data.bank.holder && (
                            <div>
                              <span style={{ fontWeight: 600 }}>Holder :</span> {data.bank.holder}
                            </div>
                          )}
                          {data.bank.accountNo && (
                            <div>
                              <span style={{ fontWeight: 600 }}>Ac/No :</span> {data.bank.accountNo}
                            </div>
                          )}
                          {data.bank.ifsc && (
                            <div>
                              <span style={{ fontWeight: 600 }}>IFSC Code :</span> {data.bank.ifsc}
                            </div>
                          )}
                          {data.bank.micr && (
                            <div>
                              <span style={{ fontWeight: 600 }}>MICR Code :</span> {data.bank.micr}
                            </div>
                          )}
                          {data.bank.branch && (
                            <div>
                              <span style={{ fontWeight: 600 }}>Branch :</span> {data.bank.branch}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Right-bottom: Stacked Totals & Authorised Signatory */}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <div
                        style={{
                          borderBottom: '1px solid #000',
                          padding: '2px 8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '10.5px',
                        }}
                      >
                        <span>Total Amount</span>
                        <span style={{ fontWeight: 600 }}>{fmt2(data.totalAmount)}</span>
                      </div>
                      <div
                        style={{
                          borderBottom: '1px solid #000',
                          padding: '2px 8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '10.5px',
                        }}
                      >
                        <span>Rounded Off</span>
                        <span style={{ fontWeight: 600 }}>{fmtSigned2(data.roundOff)}</span>
                      </div>
                      <div
                        style={{
                          borderBottom: '1px solid #000',
                          padding: '3px 8px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '13px',
                          fontWeight: 700,
                        }}
                      >
                        <span>NET AMOUNT</span>
                        <span>{fmt2(data.netAmount)}</span>
                      </div>
                      <div
                        style={{
                          flex: 1,
                          minHeight: '16mm',
                          padding: '4px 8px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          alignItems: 'flex-end',
                          fontSize: '10px',
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>Authorised Signatory</div>
                        {data.from.signatureName && (
                          <div style={{ fontWeight: 700, fontSize: '10.5px' }}>
                            {data.from.signatureName}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer line & Page X of Y below outer box */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: '2px',
                fontSize: '9px',
                color: '#000',
              }}
            >
              <span>{page.isLast ? data.from.invoiceFooter : ''}</span>
              {page.isLast && (
                <span style={{ fontWeight: 600 }}>
                  Page {page.pageNumber} of {page.totalPages}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TaxInvoiceDocument;
