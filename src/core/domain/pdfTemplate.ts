import { ValidationError } from "./errors";
import { formatItemSpecLines } from "./fabricationCatalog";
import { numberToWordsInr } from "./numberToWords";
import { BusinessSettings, Invoice, InvoiceStatus } from "./types";

export interface PdfLineItemModel {
  description: string;
  dimensions: string;
  specLines: string[];
  sqft: number;
  qty: number;
  rate: number;
  amount: number;
}

export interface PdfInvoiceModel {
  invoiceNo: string;
  invoiceDate: string;
  status: InvoiceStatus;
  business: {
    name: string;
    address: string;
    phone?: string;
    email?: string;
    gstin?: string;
    bankDetails?: string;
  };
  client: {
    name: string;
    address: string;
    phone?: string;
    gstin?: string;
  };
  items: PdfLineItemModel[];
  subtotal: number;
  discount: number;
  advancePayment: number;
  grandTotal: number;
  amountInWords: string;
}

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/**
 * Escapes HTML special characters to prevent markup injection in rendered PDFs.
 */
export const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);

const formatMoney = (amount: number): string =>
  Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const formatInvoiceDate = (isoDate: string): string => {
  if (!isoDate) return "";
  return isoDate.includes("T") ? isoDate.split("T")[0] : isoDate;
};

/**
 * Maps a persisted Invoice and BusinessSettings into a pure PDF view-model.
 */
export const mapInvoiceToPdfModel = (
  invoice: Invoice,
  settings: BusinessSettings,
): PdfInvoiceModel => {
  if (!invoice.client) {
    throw new ValidationError(
      "Invoice client details are required to generate PDF.",
    );
  }

  const grandTotal = Number(invoice.grandTotal) || 0;

  return {
    invoiceNo: invoice.invoiceNo,
    invoiceDate: formatInvoiceDate(invoice.createdAt),
    status: invoice.status,
    business: {
      name: settings.businessName,
      address: settings.address,
      phone: settings.phone || undefined,
      email: settings.email || undefined,
      gstin: settings.gstin || undefined,
      bankDetails: settings.bankDetails || undefined,
    },
    client: {
      name: invoice.client.fullName,
      address: invoice.clientAddress || "",
      phone: invoice.client.phoneNo || undefined,
      gstin: invoice.client.gstin || undefined,
    },
    items: (invoice.items ?? []).map((item) => ({
      description: item.name,
      dimensions: `${item.length}" × ${item.width}"`,
      specLines: formatItemSpecLines(item.spec),
      sqft: Number(item.totalSqft),
      qty: Number(item.quantity),
      rate: Number(item.rate),
      amount: Number(item.total),
    })),
    subtotal: Number(invoice.subtotal) || 0,
    discount: Number(invoice.discount) || 0,
    advancePayment: Number(invoice.advancePayment) || 0,
    grandTotal,
    amountInWords: numberToWordsInr(Math.max(0, grandTotal)),
  };
};

/**
 * Renders a PdfInvoiceModel into printable A4 HTML.
 */
export const renderInvoiceHtml = (model: PdfInvoiceModel): string => {
  const esc = escapeHtml;

  const businessMetaLines = [
    model.business.address ? esc(model.business.address) : "",
    model.business.gstin ? `GSTIN: ${esc(model.business.gstin)}` : "",
    [
      model.business.email ? `Email: ${esc(model.business.email)}` : "",
      model.business.phone ? `Phone: ${esc(model.business.phone)}` : "",
    ]
      .filter(Boolean)
      .join(" | "),
  ]
    .filter(Boolean)
    .join("<br/>");

  const itemRows = model.items
    .map((item) => {
      const specHtml = item.specLines
        .map((line) => `<div class="subtext">${esc(line)}</div>`)
        .join("");

      return `
      <tr>
        <td class="col-desc">
          <div class="bold">${esc(item.description)}</div>
          ${specHtml}
          <div class="subtext">${esc(item.dimensions)}</div>
        </td>
        <td class="col-size">${item.sqft.toFixed(2)}</td>
        <td class="col-qty">${item.qty}</td>
        <td class="col-rate">${formatMoney(item.rate)}</td>
        <td class="col-amt">${formatMoney(item.amount)}</td>
      </tr>`;
    })
    .join("");

  const discountRow =
    model.discount > 0
      ? `<div class="total-row">
           <span>Discount:</span>
           <span>- ₹ ${formatMoney(model.discount)}</span>
         </div>`
      : "";

  const advanceRow =
    model.advancePayment > 0
      ? `<div class="total-row">
           <span>Advance Paid:</span>
           <span>- ₹ ${formatMoney(model.advancePayment)}</span>
         </div>`
      : "";

  const bankDetailsBlock = model.business.bankDetails
    ? `<div class="bank-box">
         <strong>Bank Details:</strong> ${esc(model.business.bankDetails)}
       </div>`
    : "";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${esc(model.invoiceNo)}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Helvetica', 'Arial', sans-serif;
      font-size: 12px;
      margin: 0;
      padding: 0;
      color: #000;
      background-color: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .container {
      border: 2px solid #000;
      width: 100%;
    }
    .bold { font-weight: bold; }
    .uppercase { text-transform: uppercase; }
    .header-strip {
      background-color: #182f4d;
      color: #fff;
      padding: 12px 15px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #000;
    }
    .header-title {
      font-size: 22px;
      font-weight: bold;
      letter-spacing: 1px;
    }
    .invoice-details {
      font-size: 11px;
      text-align: right;
      line-height: 1.5;
    }
    .business-section {
      padding: 14px 15px;
      text-align: center;
      border-bottom: 1px solid #000;
    }
    .biz-name {
      font-size: 22px;
      font-weight: 900;
      margin-bottom: 4px;
      letter-spacing: 0.5px;
    }
    .biz-details {
      font-size: 11px;
      line-height: 1.45;
      color: #222;
      text-transform: none;
    }
    .info-grid {
      display: flex;
      border-bottom: 1px solid #000;
      background-color: #e6f2f9;
    }
    .bill-to-box {
      width: 62%;
      padding: 10px 12px;
      border-right: 1px solid #000;
    }
    .payment-box {
      width: 38%;
      padding: 10px 12px;
    }
    .label {
      font-weight: bold;
      font-size: 10px;
      color: #444;
      margin-bottom: 4px;
      display: block;
      text-transform: uppercase;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th {
      padding: 8px 6px;
      border-bottom: 1px solid #000;
      border-right: 1px solid #000;
      font-weight: bold;
      text-align: center;
      font-size: 11px;
      background-color: #f8fafc;
    }
    td {
      padding: 8px 6px;
      vertical-align: top;
      font-size: 12px;
      border-bottom: 1px solid #e2e8f0;
      border-right: 1px solid #000;
    }
    th:last-child, td:last-child {
      border-right: none;
    }
    .col-desc { width: 46%; text-align: left; padding-left: 10px; }
    .col-size { width: 12%; text-align: center; }
    .col-qty  { width: 10%; text-align: center; }
    .col-rate { width: 15%; text-align: right; padding-right: 8px; }
    .col-amt  { width: 17%; text-align: right; padding-right: 10px; }
    .subtext { font-size: 10px; color: #555; margin-top: 2px; }
    .summary-section {
      display: flex;
      border-top: 1px solid #000;
      border-bottom: 1px solid #000;
    }
    .terms-box {
      width: 58%;
      padding: 10px 12px;
      font-size: 10px;
      border-right: 1px solid #000;
    }
    .terms-list {
      margin: 5px 0 0 15px;
      padding: 0;
    }
    .terms-list li {
      margin-bottom: 3px;
    }
    .bank-box {
      margin-top: 8px;
      padding-top: 6px;
      border-top: 1px dashed #999;
      font-size: 10px;
    }
    .total-box {
      width: 42%;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      padding: 10px 12px;
      gap: 6px;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
    }
    .grand-total-row {
      display: flex;
      justify-content: space-between;
      font-size: 14px;
      font-weight: bold;
      border-top: 1px solid #000;
      padding-top: 6px;
      margin-top: 2px;
    }
    .amount-words-strip {
      padding: 8px 12px;
      border-bottom: 1px solid #000;
      font-weight: bold;
      font-size: 11px;
    }
    .signatory-section {
      padding: 28px 15px 12px 15px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header-strip">
      <div class="header-title">INVOICE</div>
      <div class="invoice-details">
        <div><strong>INVOICE NO:</strong> ${esc(model.invoiceNo)}</div>
        <div><strong>DATE:</strong> ${esc(model.invoiceDate)}</div>
        <div><strong>STATUS:</strong> ${esc(model.status)}</div>
      </div>
    </div>

    <div class="business-section">
      <div class="biz-name uppercase">${esc(model.business.name)}</div>
      <div class="biz-details">${businessMetaLines}</div>
    </div>

    <div class="info-grid">
      <div class="bill-to-box">
        <span class="label">Bill To:</span>
        <div class="bold" style="font-size: 13px; margin-bottom: 2px;">${esc(model.client.name)}</div>
        ${model.client.address ? `<div>${esc(model.client.address)}</div>` : ""}
        ${model.client.phone ? `<div style="margin-top:2px;">Phone: ${esc(model.client.phone)}</div>` : ""}
        <div style="margin-top:2px;">GSTIN: ${esc(model.client.gstin || "N/A")}</div>
      </div>
      <div class="payment-box">
        <span class="label">Payment Mode:</span>
        <div>Cash / UPI / Bank Transfer</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th class="col-desc" style="text-align:left; padding-left:10px;">Description</th>
          <th class="col-size">Sqft</th>
          <th class="col-qty">Qty</th>
          <th class="col-rate">Rate</th>
          <th class="col-amt">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
      </tbody>
    </table>

    <div class="summary-section">
      <div class="terms-box">
        <div class="bold" style="text-decoration: underline;">Terms &amp; Conditions</div>
        <ol class="terms-list">
          <li>Sold goods are not returnable. Custom orders, once processed or cut to size, cannot be cancelled or exchanged.</li>
          <li>Customers are requested to inspect materials/fabrication quality upon delivery.</li>
          <li>Payments not received by the due date will attract interest @ 18% p.a.</li>
        </ol>
        ${bankDetailsBlock}
      </div>

      <div class="total-box">
        <div class="total-row">
          <span>Subtotal:</span>
          <span>₹ ${formatMoney(model.subtotal)}</span>
        </div>
        ${discountRow}
        ${advanceRow}
        <div class="grand-total-row">
          <span>Grand Total:</span>
          <span>₹ ${formatMoney(model.grandTotal)}</span>
        </div>
      </div>
    </div>

    <div class="amount-words-strip uppercase">
      Total Amount (in Words): <span style="font-weight: normal; margin-left: 5px;">${esc(model.amountInWords)}</span>
    </div>

    <div class="signatory-section">
      <div style="font-size: 10px; color: #666;">Computer generated invoice.</div>
      <div style="text-align: right;">
        <div class="bold" style="font-size: 11px; margin-bottom: 28px;">For : ${esc(model.business.name)}</div>
        <div style="border-top: 1px solid #000; padding-top: 5px; font-size: 11px;">Authorised Signatory</div>
      </div>
    </div>
  </div>
</body>
</html>`;
};

/**
 * Convenience helper composing invoice mapping and HTML rendering.
 */
export const buildInvoiceHtml = (
  invoice: Invoice,
  settings: BusinessSettings,
): string => renderInvoiceHtml(mapInvoiceToPdfModel(invoice, settings));
