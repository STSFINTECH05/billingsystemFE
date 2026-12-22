import React from 'react';
import { computeInvoiceDisplayData, paginateInvoiceItems, fmt2, fmtSigned2 } from '../utils/invoiceUtils';

const COL_WIDTHS_GST_LANDSCAPE = [
  '3.5%',  // No
  '25.5%', // Item Name
  '7.5%',  // HSN Code
  '6.5%',  // MRP
  '8.5%',  // Case - Pcs
  '7%',    // Qty
  '4.5%',  // Free
  '6.5%',  // Rate
  '5%',    // Disc. %
  '8.5%',  // Taxable Amount
  '4%',    // Gst %
  '6.5%',  // Net Rate
  '6.5%',  // Amount
];

const COL_WIDTHS_NONGST_LANDSCAPE = [
  '4%',    // No
  '34%',   // Item Name (widened)
  '8%',    // HSN Code
  '7%',    // MRP
  '9%',    // Case - Pcs
  '7.5%',  // Qty
  '5%',    // Free
  '7%',    // Rate
  '6%',    // Discount
  '6%',    // Net Rate
  '6.5%',  // Amount
];

const COL_WIDTHS_GST_PORTRAIT = [
  '3.5%',  // No
  '21%',   // Item Name
  '7.5%',  // HSN Code
  '6.5%',  // MRP
  '8%',    // Case - Pcs
  '7%',    // Qty
  '4.5%',  // Free
  '6.5%',  // Rate
  '5%',    // Disc. %
  '9%',    // Taxable Amount
  '4.5%',  // Gst %
  '7.5%',  // Net Rate
  '9.5%',  // Amount
];

const COL_WIDTHS_NONGST_PORTRAIT = [
  '4%',    // No
  '30.5%', // Item Name (widened)
  '8%',    // HSN Code
  '7%',    // MRP
  '8.5%',  // Case - Pcs
  '7.5%',  // Qty
  '5%',    // Free
  '7%',    // Rate
  '6.5%',  // Discount
  '7.5%',  // Net Rate
  '8.5%',  // Amount
];

const TaxInvoiceDocument = ({ invoice, warehouse, settings }) => {
  if (!invoice) return null;

  const data = computeInvoiceDisplayData(invoice, warehouse, settings);
  const isLandscape = data.orientation !== 'portrait';
  const pages = paginateInvoiceItems(data.rows, data.orientation, data.isGstBill);

  const colWidths = isLandscape
    ? (data.isGstBill ? COL_WIDTHS_GST_LANDSCAPE : COL_WIDTHS_NONGST_LANDSCAPE)
    : (data.isGstBill ? COL_WIDTHS_GST_PORTRAIT : COL_WIDTHS_NONGST_PORTRAIT);

  const baseWidth = isLandscape ? '281mm' : '194mm';
  const fullPageHeight = isLandscape ? '194mm' : '281mm';

  const tdBase = {
    borderRight: '1px solid #000',
    padding: '2.5px 5px',
    verticalAlign: 'top',
    fontSize: isLandscape ? '10.5px' : '9.5px',
    lineHeight: '1.3',
    color: '#000',
    fontWeight: 400,
    fontVariantNumeric: 'tabular-nums',
  };

  const thBase = {
    borderRight: '1px solid #000',
    borderBottom: '1px solid #000',
    padding: '3.5px 3px',
    fontWeight: 700,
    fontSize: isLandscape ? '10px' : '9px',
    lineHeight: '1.2',
    color: '#000',
    backgroundColor: '#fff',
    verticalAlign: 'middle',
  };

  const isNonGstCompactVariant = !data.isGstBill && !data.hasBankDetails;

  return (
    <div
      className="tax-invoice-root bg-white text-black"
      style={{
        fontFamily: '"Helvetica Neue", Arial, "Segoe UI", system-ui, sans-serif',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {pages.map((page) => {
        const pageStyle = page.isLast
          ? { width: baseWidth }
          : { width: baseWidth, minHeight: fullPageHeight, height: fullPageHeight };
        const tableAreaHeight = page.isLast
          ? 'auto'
          : (isLandscape ? '142mm' : '222mm');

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
                marginBottom: '2px',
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
                  minHeight: isLandscape ? '26mm' : '29mm',
                }}
              >
                {/* LEFT (FROM) */}
                <div
                  style={{
                    borderRight: '1px solid #000',
                    padding: '4px 8px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                  }}
                >
                  {data.from.logoUrl && (
                    <img
                      src={data.from.logoUrl}
                      alt="Logo"
                      style={{
                        width: '54px',
                        height: '54px',
                        objectFit: 'contain',
                        flexShrink: 0,
                        marginTop: '2px',
                      }}
                    />
                  )}
                  <div style={{ fontSize: '10.5px', lineHeight: '1.3', color: '#000', flex: 1 }}>
                    {data.from.name && (
                      <div
                        style={{
                          fontFamily: 'Georgia, "Times New Roman", Times, serif',
                          fontWeight: 700,
                          fontSize: '17px',
                          lineHeight: '1.15',
                          marginBottom: '2px',
                        }}
                      >
                        {data.from.name}
                      </div>
                    )}
                    {data.from.address && <div style={{ fontWeight: 400 }}>{data.from.address}</div>}
                    {data.from.cityStatePin && <div style={{ fontWeight: 400 }}>{data.from.cityStatePin}</div>}
                    {(data.from.mobile || data.from.email) && (
                      <div style={{ fontWeight: 600 }}>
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
                    padding: '4px 8px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    fontSize: '10.5px',
                    lineHeight: '1.3',
                    color: '#000',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                      <span style={{ fontWeight: 400 }}>To.</span>
                      <span style={{ fontWeight: 700, fontSize: '12px' }}>{data.to.name}</span>
                    </div>
                    {data.to.addressLines.map((line, i) => (
                      <div key={i} style={{ paddingLeft: '24px', fontWeight: 400, whiteSpace: 'pre-wrap' }}>
                        {line}
                      </div>
                    ))}
                  </div>
                  {(data.to.phone || data.to.gstin) && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        paddingLeft: '24px',
                        marginTop: '3px',
                        fontWeight: 600,
                      }}
                    >
                      <span>{data.to.phone || ''}</span>
                      <span>{data.to.gstin ? `GST:  ${data.to.gstin}` : ''}</span>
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
                  fontSize: '11.5px',
                  fontWeight: 700,
                }}
              >
                <div>Bill No. :&nbsp;&nbsp;{data.billNo}</div>
                <div style={{ textAlign: 'center' }}>Date:&nbsp;&nbsp;{data.dateStr}</div>
                <div style={{ textAlign: 'center' }}>Area :&nbsp;&nbsp;{data.area}</div>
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
                      <th style={{ ...thBase, textAlign: 'left', paddingLeft: '6px' }}>Item Name</th>
                      <th style={{ ...thBase, textAlign: 'center' }}>
                        HSN<br />Code
                      </th>
                      <th style={{ ...thBase, textAlign: 'center' }}>MRP</th>
                      <th style={{ ...thBase, textAlign: 'center' }}>Case - Pcs</th>
                      <th style={{ ...thBase, textAlign: 'right', paddingRight: '5px' }}>Qty</th>
                      <th style={{ ...thBase, textAlign: 'center' }}>Free</th>
                      <th style={{ ...thBase, textAlign: 'center' }}>Rate</th>
                      <th style={{ ...thBase, textAlign: 'center' }}>
                        {data.isGstBill ? (
                          <>
                            Disc.<br />%
                          </>
                        ) : (
                          'Discount'
                        )}
                      </th>
                      {data.isGstBill && (
                        <th style={{ ...thBase, textAlign: 'center' }}>
                          Taxable<br />Amount
                        </th>
                      )}
                      {data.isGstBill && (
                        <th style={{ ...thBase, textAlign: 'center' }}>
                          Gst<br />%
                        </th>
                      )}
                      <th style={{ ...thBase, textAlign: 'center' }}>
                        Net<br />Rate
                      </th>
                      <th style={{ ...thBase, textAlign: 'center', borderRight: 'none' }}>Amount</th>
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
                            paddingLeft: '6px',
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
                          <td style={{ ...tdBase, textAlign: 'center' }}>{row.gstPct}</td>
                        )}
                        <td style={{ ...tdBase, textAlign: 'right' }}>{row.netRate}</td>
                        <td style={{ ...tdBase, textAlign: 'right', borderRight: 'none' }}>
                          {row.amount}
                        </td>
                      </tr>
                    ))}

                    {/* Filler row only on non-final multi-page sheets; final page stays compact */}
                    {!page.isLast && (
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
                    )}
                  </tbody>
                </table>
              </div>

              {/* E. Final Page Summary Block (Exact 2-column split matching Image 2 & Image 3) */}
              {page.isLast && (
                <div
                  style={{
                    borderTop: '1px solid #000',
                    display: 'grid',
                    gridTemplateColumns: '1.8fr 1fr',
                  }}
                >
                  {/* LEFT SIDE (~64%): Words + Qty/Case/Disc + (GST & Bank OR Non-GST Signatory) */}
                  <div style={{ borderRight: '1px solid #000', display: 'flex', flexDirection: 'column' }}>
                    {/* Row 1: Amount in words */}
                    <div
                      style={{
                        borderBottom: '1px solid #000',
                        padding: '3px 8px',
                        fontSize: '10.5px',
                        fontWeight: 700,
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
                        fontWeight: 700,
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                      }}
                    >
                      <span>Total Qty =&gt;&nbsp;&nbsp;{data.totalQty}</span>
                      <span>Tot.Case =&gt;&nbsp;&nbsp;{data.totalCases > 0 ? data.totalCases : ''}</span>
                      <span>C.Disc. =&gt;&nbsp;&nbsp;{data.cashDiscount > 0 ? fmt2(data.cashDiscount) : ''}</span>
                    </div>

                    {/* Row 3 */}
                    {isNonGstCompactVariant ? (
                      <div
                        style={{
                          flex: 1,
                          minHeight: '22mm',
                          padding: '6px 12px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                        }}
                      >
                        <div
                          style={{
                            fontFamily: 'Georgia, "Times New Roman", Times, serif',
                            fontWeight: 700,
                            fontSize: '15px',
                          }}
                        >
                          {data.from.signatureName}
                        </div>
                        <div style={{ fontSize: '11px', fontWeight: 700 }}>
                          Authorised Signatory
                        </div>
                      </div>
                    ) : (
                      <div
                        style={{
                          flex: 1,
                          display: 'grid',
                          gridTemplateColumns: '1.28fr 1fr',
                        }}
                      >
                        {/* Left-bottom: GST Summary Table (clean borderless interior, only header line & line above TOTAL) */}
                        <div style={{ borderRight: '1px solid #000', padding: '2px 6px' }}>
                          {data.isGstBill && (
                            <table
                              style={{
                                width: '100%',
                                height: '100%',
                                borderCollapse: 'collapse',
                                fontSize: '10px',
                                fontWeight: 400,
                              }}
                            >
                              <thead>
                                <tr style={{ fontWeight: 700 }}>
                                  <th style={{ padding: '2px 3px', textAlign: 'left' }}>GST</th>
                                  <th style={{ padding: '2px 3px', textAlign: 'right' }}>Taxable Amount</th>
                                  {data.isInterState ? (
                                    <th style={{ padding: '2px 3px', textAlign: 'right' }}>IGST</th>
                                  ) : (
                                    <>
                                      <th style={{ padding: '2px 3px', textAlign: 'right' }}>CGST</th>
                                      <th style={{ padding: '2px 3px', textAlign: 'right' }}>SGST</th>
                                    </>
                                  )}
                                </tr>
                              </thead>
                              <tbody>
                                {data.gstSlabs.map((slab) => (
                                  <tr key={slab.label}>
                                    <td style={{ padding: '1px 3px', textAlign: 'left' }}>{slab.label} :</td>
                                    <td style={{ padding: '1px 3px', textAlign: 'right' }}>{slab.taxable}</td>
                                    {data.isInterState ? (
                                      <td style={{ padding: '1px 3px', textAlign: 'right' }}>{slab.igst}</td>
                                    ) : (
                                      <>
                                        <td style={{ padding: '1px 3px', textAlign: 'right' }}>{slab.cgst}</td>
                                        <td style={{ padding: '1px 3px', textAlign: 'right' }}>{slab.sgst}</td>
                                      </>
                                    )}
                                  </tr>
                                ))}
                                <tr style={{ borderTop: '1px solid #000', fontWeight: 700 }}>
                                  <td style={{ padding: '2px 3px', textAlign: 'left' }}>TOTAL :</td>
                                  <td style={{ padding: '2px 3px', textAlign: 'right' }}>
                                    {data.gstTotals.taxable > 0 ? fmt2(data.gstTotals.taxable) : ''}
                                  </td>
                                  {data.isInterState ? (
                                    <td style={{ padding: '2px 3px', textAlign: 'right' }}>
                                      {data.gstTotals.igst > 0 ? fmt2(data.gstTotals.igst) : ''}
                                    </td>
                                  ) : (
                                    <>
                                      <td style={{ padding: '2px 3px', textAlign: 'right' }}>
                                        {data.gstTotals.cgst > 0 ? fmt2(data.gstTotals.cgst) : ''}
                                      </td>
                                      <td style={{ padding: '2px 3px', textAlign: 'right' }}>
                                        {data.gstTotals.sgst > 0 ? fmt2(data.gstTotals.sgst) : ''}
                                      </td>
                                    </>
                                  )}
                                </tr>
                              </tbody>
                            </table>
                          )}
                        </div>

                        {/* Middle-bottom: Bank Details */}
                        <div style={{ padding: '3px 8px', fontSize: '10px', lineHeight: '1.35', fontWeight: 400 }}>
                          {data.hasBankDetails && (
                            <div>
                              <div
                                style={{
                                  textAlign: 'center',
                                  fontFamily: 'Georgia, "Times New Roman", Times, serif',
                                  fontSize: '11.5px',
                                  fontWeight: 700,
                                  marginBottom: '2px',
                                }}
                              >
                                Bank Details
                              </div>
                              {(data.bank.holder || data.from.name) && (
                                <div
                                  style={{
                                    fontFamily: 'Georgia, "Times New Roman", Times, serif',
                                    fontSize: '11px',
                                    fontWeight: 700,
                                  }}
                                >
                                  {data.bank.holder || data.from.name}
                                </div>
                              )}
                              {data.bank.bankName && <div>Bank : {data.bank.bankName}</div>}
                              {data.bank.accountNo && <div>Ac /No : {data.bank.accountNo}</div>}
                              {data.bank.ifsc && <div>IFSC Code : {data.bank.ifsc}</div>}
                              {data.bank.micr && <div>MICR Code : {data.bank.micr}</div>}
                              {data.bank.branch && <div>Branch : {data.bank.branch}</div>}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT SIDE (~36%): Total Amount + Rounded Off | Net Amount | Authorised Signatory */}
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {/* Top Totals Box */}
                    <div
                      style={{
                        borderBottom: '1px solid #000',
                        padding: '4px 10px',
                        fontSize: '11px',
                        fontWeight: 500,
                      }}
                    >
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 16px 1fr', alignItems: 'center', marginBottom: '2px' }}>
                        <span>Total Amount</span>
                        <span style={{ textAlign: 'center' }}>:</span>
                        <span style={{ textAlign: 'right', fontWeight: 600 }}>{fmt2(data.totalAmount)}</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 16px 1fr', alignItems: 'center', marginBottom: '2px' }}>
                        <span>Rounded Off</span>
                        <span style={{ textAlign: 'center' }}>:</span>
                        <span style={{ textAlign: 'right', fontWeight: 600 }}>{fmtSigned2(data.roundOff)}</span>
                      </div>
                      <div style={{ textAlign: 'right', fontWeight: 500 }}>{fmt2(data.cashDiscount)}</div>
                    </div>

                    {/* Net Amount Box */}
                    <div
                      style={{
                        borderBottom: isNonGstCompactVariant ? 'none' : '1px solid #000',
                        padding: '5px 10px',
                        display: 'grid',
                        gridTemplateColumns: '1fr 16px 1fr',
                        alignItems: 'center',
                        fontSize: '12.5px',
                        fontWeight: 700,
                        flex: isNonGstCompactVariant ? 1 : 'none',
                      }}
                    >
                      <span>Net Amount</span>
                      <span style={{ textAlign: 'center' }}>:</span>
                      <span style={{ textAlign: 'right', fontSize: '13.5px' }}>{fmt2(data.netAmount)}</span>
                    </div>

                    {/* Signature Box (standard GST / Bank layout) */}
                    {!isNonGstCompactVariant && (
                      <div
                        style={{
                          flex: 1,
                          minHeight: '16mm',
                          padding: '4px 8px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                        }}
                      >
                        <div style={{ fontSize: '11px', fontWeight: 700 }}>Authorised Signatory</div>
                        {data.from.signatureName && (
                          <div
                            style={{
                              fontFamily: 'Georgia, "Times New Roman", Times, serif',
                              fontWeight: 700,
                              fontSize: '13px',
                            }}
                          >
                            {data.from.signatureName}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Below Outer Box: Continued....N (non-final) OR Invoice Footer & Page X of Y */}
            {!page.isLast ? (
              <div
                style={{
                  textAlign: 'center',
                  fontFamily: 'Georgia, "Times New Roman", Times, serif',
                  fontSize: '12px',
                  fontWeight: 600,
                  paddingTop: '3px',
                  color: '#000',
                }}
              >
                Continued....{page.pageNumber}
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '2px',
                  fontSize: '9.5px',
                  fontWeight: 600,
                  fontStyle: 'italic',
                  color: '#000',
                }}
              >
                <span>{data.from.invoiceFooter}</span>
                {page.totalPages > 1 && (
                  <span style={{ fontStyle: 'normal' }}>
                    Page {page.pageNumber} of {page.totalPages}
                  </span>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default TaxInvoiceDocument;
