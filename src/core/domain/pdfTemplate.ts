import { ItemCutListResult, ProjectMaterialSummary } from "./cutListEngine";
import { renderDiagramSvgMarkup } from "./diagramSvg";
import { DimensionUnit, formatDimension } from "./dimensionUnit";
import { ValidationError } from "./errors";
import { formatItemSpecLines } from "./fabricationCatalog";
import { calculateTotalSqftSum, round2 } from "./invoiceCalculator";
import { AcpSheetPlan, JaliRollPlan, SectionNestingSummary } from "./nestingEngine";
import { numberToWordsInr } from "./numberToWords";
import {
  DocumentType,
  ExtraChargeLine,
  GstMode,
  splitGstAmount,
} from "./quotationMath";
import { BusinessSettings, Invoice, InvoiceStatus } from "./types";
import { resolveTypologyFromItemName } from "./typologyCatalog";

export interface PdfLineItemModel {
  description: string;
  dimensions: string;
  specLines: string[];
  sqft: number;
  qty: number;
  rate: number;
  amount: number;
  diagramSvg?: string;
}

export interface PdfInvoiceModel {
  docType: DocumentType;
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
  extraCharges: ExtraChargeLine[];
  discount: number;
  gstMode: GstMode;
  gstRate: number;
  gstAmount: number;
  advancePayment: number;
  grandTotal: number;
  termsText?: string;
  amountInWords: string;
}

export interface BuildInvoiceHtmlOptions {
  includeDiagrams?: boolean;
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
 * Maps a persisted Invoice/Quotation and BusinessSettings into a pure PDF view-model.
 */
export const mapInvoiceToPdfModel = (
  invoice: Invoice,
  settings: BusinessSettings,
  options: BuildInvoiceHtmlOptions = {},
): PdfInvoiceModel => {
  if (!invoice.client) {
    throw new ValidationError(
      "Invoice client details are required to generate PDF.",
    );
  }

  const grandTotal = Number(invoice.grandTotal) || 0;
  const docType: DocumentType = invoice.docType ?? "INVOICE";
  const gstMode: GstMode = invoice.gstMode ?? "NONE";
  const gstRate = Number(invoice.gstRate ?? 0);
  const gstAmount = Number(invoice.gstAmount ?? 0);

  return {
    docType,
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
    items: (invoice.items ?? []).map((item) => {
      let diagramSvg: string | undefined;
      if (options.includeDiagrams) {
        const typologySlug =
          item.spec?.typologySlug || resolveTypologyFromItemName(item.name).slug;
        diagramSvg = renderDiagramSvgMarkup({
          typologySlug,
          widthInches: item.length,
          heightInches: item.width,
          compact: true,
        });
      }

      return {
        description: item.name,
        dimensions: `${item.length}" × ${item.width}"`,
        specLines: formatItemSpecLines(item.spec),
        sqft: Number(item.totalSqft),
        qty: Number(item.quantity),
        rate: Number(item.rate),
        amount: Number(item.total),
        diagramSvg,
      };
    }),
    subtotal: Number(invoice.subtotal) || 0,
    extraCharges: invoice.extraCharges ?? [],
    discount: Number(invoice.discount) || 0,
    gstMode,
    gstRate,
    gstAmount,
    advancePayment: Number(invoice.advancePayment) || 0,
    grandTotal,
    termsText: invoice.termsText?.trim() || undefined,
    amountInWords: numberToWordsInr(Math.max(0, grandTotal)),
  };
};

/**
 * Renders a PdfInvoiceModel into printable A4 HTML.
 */
const formatBusinessMetaLines = (business: PdfInvoiceModel["business"]): string =>
  [
    business.address ? escapeHtml(business.address) : "",
    business.gstin ? `GSTIN: ${escapeHtml(business.gstin)}` : "",
    [
      business.email ? `Email: ${escapeHtml(business.email)}` : "",
      business.phone ? `Phone: ${escapeHtml(business.phone)}` : "",
    ]
      .filter(Boolean)
      .join(" | "),
  ]
    .filter(Boolean)
    .join("<br/>");

const buildTotalsBreakdownRows = (model: PdfInvoiceModel, rowClass = "total-row"): string => {
  const esc = escapeHtml;
  const extraChargeRows = model.extraCharges
    .map(
      (line) => `<div class="${rowClass}">
         <span>${esc(line.label)}:</span>
         <span>+ ₹ ${formatMoney(line.amount)}</span>
       </div>`,
    )
    .join("");

  const discountRow =
    model.discount > 0
      ? `<div class="${rowClass}">
           <span>Discount:</span>
           <span>- ₹ ${formatMoney(model.discount)}</span>
         </div>`
      : "";

  let gstRows = "";
  if (model.gstMode === "CGST_SGST" && model.gstAmount > 0) {
    const { cgstAmount: cgst, sgstAmount: sgst } = splitGstAmount(
      model.gstAmount,
      model.gstMode,
    );
    const halfRate = round2(model.gstRate / 2);
    gstRows = `<div class="${rowClass}">
         <span>CGST (${halfRate}%):</span>
         <span>+ ₹ ${formatMoney(cgst)}</span>
       </div>
       <div class="${rowClass}">
         <span>SGST (${halfRate}%):</span>
         <span>+ ₹ ${formatMoney(sgst)}</span>
       </div>`;
  } else if (model.gstMode === "IGST" && model.gstAmount > 0) {
    const { igstAmount } = splitGstAmount(model.gstAmount, model.gstMode);
    gstRows = `<div class="${rowClass}">
         <span>IGST (${model.gstRate}%):</span>
         <span>+ ₹ ${formatMoney(igstAmount)}</span>
       </div>`;
  }

  const advanceRow =
    model.advancePayment > 0
      ? `<div class="${rowClass}">
           <span>Advance Paid:</span>
           <span>- ₹ ${formatMoney(model.advancePayment)}</span>
         </div>`
      : "";

  return `${extraChargeRows}${discountRow}${gstRows}${advanceRow}`;
};

const buildTermsListItems = (
  termsText: string | undefined,
  docType: DocumentType,
  status?: InvoiceStatus,
): string => {
  const esc = escapeHtml;
  if (termsText && termsText.trim().length > 0) {
    return termsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => `<li>${esc(line)}</li>`)
      .join("");
  }

  if (docType === "QUOTE") {
    return `<li>This quotation is valid for 15 days from the issue date.</li>
       <li>Final billing will be based on actual site measurements and approved finish selections.</li>
       <li>Work commences upon quotation approval and agreed booking advance.</li>`;
  }

  if (status === "PAID") {
    return `<li>Payment received in full against completed fabrication work.</li>
       <li>Materials inspected and handed over as per approved specifications.</li>
       <li>Thank you for your business.</li>`;
  }

  return `<li>Sold goods are not returnable. Custom orders, once processed or cut to size, cannot be cancelled or exchanged.</li>
     <li>Customers are requested to inspect materials/fabrication quality upon delivery.</li>
     <li>Payments not received by the due date will attract interest @ 18% p.a.</li>`;
};

interface DocumentTemplateConfig {
  headTitlePrefix: string;
  docTitle: string;
  docNoLabel: string;
  statusBadgeText?: string;
  statusBadgeBg?: string;
  statusBadgeBorder?: string;
  statusBadgeColor?: string;
  headerGradient: string;
  headerMetaColor: string;
  accentTextColor: string;
  cardBorderColor: string;
  tableHeaderBg: string;
  totalBarBg: string;
  clientSectionLabel: string;
  showClientGstinFallback: boolean;
  metaSectionLabel: string;
  metaRows: { key: string; value: string }[];
  termsSectionLabel: string;
  bankLabel: string;
  grandTotalLabel: string;
  settlementSubRowHtml?: string;
  amountInWordsLabel: string;
  leftSigCaption: string;
  leftSigLine: string;
  rightSigLine: string;
  footnote: string;
  termsDocType: DocumentType;
}

const renderModernDocumentHtml = (
  model: PdfInvoiceModel,
  config: DocumentTemplateConfig,
): string => {
  const esc = escapeHtml;
  const businessMetaLines = formatBusinessMetaLines(model.business);
  const totalUnits = model.items.reduce((sum, item) => sum + item.qty, 0);
  const totalSqftSum = calculateTotalSqftSum(
    model.items.map((item) => ({ totalSqft: item.sqft, quantity: item.qty })),
  );
  const itemCountLabel = `${model.items.length} ${model.items.length === 1 ? "Item" : "Items"} · ${totalUnits} ${totalUnits === 1 ? "Unit" : "Units"} · ${totalSqftSum.toFixed(2)} Sq.ft`;

  const itemRows = model.items
    .map((item) => {
      const specHtml = item.specLines
        .map((line) => `<div class="doc-spec">${esc(line)}</div>`)
        .join("");

      const thumbHtml = item.diagramSvg
        ? `<div class="item-flex"><div class="doc-thumb">${item.diagramSvg}</div><div class="item-copy">`
        : `<div class="item-copy">`;

      return `
      <tr>
        <td class="col-desc">
          ${thumbHtml}
            <div class="doc-item-title">${esc(item.description)}</div>
            ${specHtml}
            <div class="dim-pill-wrap"><span class="dim-pill">${esc(item.dimensions)}</span></div>
          ${item.diagramSvg ? "</div></div>" : "</div>"}
        </td>
        <td class="col-size">${item.sqft.toFixed(2)}</td>
        <td class="col-qty">${item.qty}</td>
        <td class="col-rate">${formatMoney(item.rate)}</td>
        <td class="col-amt doc-amt">${formatMoney(item.amount)}</td>
      </tr>`;
    })
    .join("");

  const breakdownRows = buildTotalsBreakdownRows(model, "total-row");
  const termsItemsHtml = buildTermsListItems(
    model.termsText,
    config.termsDocType,
    model.status,
  );
  const bankDetailsBlock = model.business.bankDetails
    ? `<div class="doc-bank-box">
         <strong>${esc(config.bankLabel)}</strong> ${esc(model.business.bankDetails)}
       </div>`
    : "";

  const statusBadgeHtml = config.statusBadgeText
    ? `<div class="doc-status-pill" style="background-color:${config.statusBadgeBg};border:1px solid ${config.statusBadgeBorder};color:${config.statusBadgeColor};">${esc(config.statusBadgeText)}</div>`
    : "";

  const metaRowsHtml = config.metaRows
    .map(
      (row) => `<div class="doc-kv-row">
          <span class="doc-kv-key">${esc(row.key)}</span>
          <span class="doc-kv-val">${esc(row.value)}</span>
        </div>`,
    )
    .join("");

  const clientGstinHtml = config.showClientGstinFallback
    ? `<div class="doc-client-line">GSTIN: ${esc(model.client.gstin || "N/A")}</div>`
    : model.client.gstin
      ? `<div class="doc-client-line">GSTIN: ${esc(model.client.gstin)}</div>`
      : "";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>${esc(config.headTitlePrefix)} ${esc(model.invoiceNo)}</title>
  <style>
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Helvetica', 'Arial', sans-serif;
      font-size: 12px;
      margin: 0;
      padding: 0;
      color: #1e293b;
      background-color: #ffffff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .doc-page {
      width: 100%;
    }
    .doc-header {
      background: ${config.headerGradient};
      color: #ffffff;
      border-radius: 12px;
      padding: 18px 20px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 14px;
    }
    .doc-biz-name {
      font-size: 20px;
      font-weight: 800;
      letter-spacing: 0.4px;
      margin-bottom: 6px;
      text-transform: uppercase;
    }
    .doc-biz-meta {
      font-size: 10.5px;
      line-height: 1.5;
      color: ${config.headerMetaColor};
    }
    .doc-badge-col {
      text-align: right;
      flex-shrink: 0;
    }
    .doc-title-row {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 8px;
      margin-bottom: 6px;
    }
    .doc-title {
      font-size: 21px;
      font-weight: 800;
      letter-spacing: 1.6px;
    }
    .doc-status-pill {
      display: inline-block;
      border-radius: 999px;
      padding: 3px 9px;
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: 0.6px;
    }
    .doc-no-pill {
      display: inline-block;
      background-color: rgba(255, 255, 255, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.28);
      border-radius: 999px;
      padding: 3px 10px;
      font-size: 11px;
      font-weight: 700;
      margin-bottom: 6px;
    }
    .doc-header-meta {
      font-size: 10.5px;
      line-height: 1.5;
      color: ${config.headerMetaColor};
    }
    .doc-info-grid {
      display: flex;
      gap: 12px;
      margin-bottom: 14px;
    }
    .doc-card {
      border: 1px solid ${config.cardBorderColor};
      border-radius: 10px;
      background-color: #f8fafc;
      padding: 12px 14px;
    }
    .doc-client-card {
      width: 58%;
    }
    .doc-meta-card {
      width: 42%;
    }
    .doc-card-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      color: #52657a;
      margin-bottom: 6px;
    }
    .doc-client-name {
      font-size: 14px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 3px;
    }
    .doc-client-line {
      font-size: 11px;
      color: #334155;
      line-height: 1.45;
    }
    .doc-kv-row {
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      padding: 3px 0;
      border-bottom: 1px dashed #e2e8f0;
    }
    .doc-kv-row:last-child {
      border-bottom: none;
    }
    .doc-kv-key {
      color: #64748b;
    }
    .doc-kv-val {
      font-weight: 600;
      color: #1e293b;
      text-align: right;
    }
    .doc-table-wrap {
      border: 1px solid ${config.cardBorderColor};
      border-radius: 12px;
      overflow: hidden;
      background-color: #ffffff;
      margin-bottom: 14px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th {
      background-color: ${config.tableHeaderBg};
      color: ${config.accentTextColor};
      padding: 10px 8px;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.6px;
      text-transform: uppercase;
      text-align: center;
      border-bottom: 1px solid ${config.cardBorderColor};
    }
    td {
      padding: 10px 8px;
      vertical-align: top;
      font-size: 11.5px;
      color: #1e293b;
      border-bottom: 1px solid #eef2f6;
    }
    tbody tr:nth-child(even) {
      background-color: #f8fafc;
    }
    tbody tr:last-child td {
      border-bottom: none;
    }
    .col-desc { width: 47%; text-align: left; padding-left: 12px; }
    .col-size { width: 12%; text-align: center; }
    .col-qty  { width: 9%; text-align: center; }
    .col-rate { width: 15%; text-align: right; padding-right: 10px; }
    .col-amt  { width: 17%; text-align: right; padding-right: 12px; }
    .doc-amt { font-weight: 700; color: #0f172a; }
    .item-flex { display: flex; align-items: flex-start; gap: 10px; }
    .item-copy { min-width: 0; }
    .doc-thumb {
      width: 64px;
      height: 52px;
      border: 1px solid ${config.cardBorderColor};
      border-radius: 8px;
      background-color: #f8fafc;
      padding: 3px;
      flex-shrink: 0;
    }
    .doc-thumb svg {
      width: 100%;
      height: 100%;
      display: block;
    }
    .doc-item-title {
      font-weight: 700;
      font-size: 12px;
      color: #0f172a;
      margin-bottom: 2px;
    }
    .doc-spec {
      font-size: 10px;
      color: #475569;
      line-height: 1.35;
    }
    .dim-pill-wrap {
      margin-top: 4px;
    }
    .dim-pill {
      display: inline-block;
      background-color: ${config.tableHeaderBg};
      color: ${config.accentTextColor};
      border-radius: 999px;
      padding: 2px 8px;
      font-size: 9.5px;
      font-weight: 600;
    }
    .doc-summary-grid {
      display: flex;
      gap: 12px;
      margin-bottom: 12px;
    }
    .doc-terms-card {
      width: 56%;
      border: 1px solid ${config.cardBorderColor};
      border-radius: 10px;
      background-color: #f8fafc;
      padding: 12px 14px;
      font-size: 10px;
      color: #334155;
    }
    .doc-terms-list {
      margin: 4px 0 0 15px;
      padding: 0;
    }
    .doc-terms-list li {
      margin-bottom: 4px;
      line-height: 1.4;
    }
    .doc-bank-box {
      margin-top: 8px;
      padding-top: 7px;
      border-top: 1px dashed #cbd5e1;
      font-size: 10px;
      color: #334155;
    }
    .doc-totals-card {
      width: 44%;
      border: 1px solid ${config.cardBorderColor};
      border-radius: 10px;
      background-color: #ffffff;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      gap: 6px;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
      color: #334155;
    }
    .paid-balance-row {
      font-weight: 700;
      color: #14532d;
    }
    .grand-total-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background-color: ${config.totalBarBg};
      color: #ffffff;
      border-radius: 8px;
      padding: 9px 11px;
      margin-top: 4px;
      font-size: 13.5px;
      font-weight: 700;
    }
    .doc-words-strip {
      border: 1px solid ${config.cardBorderColor};
      border-radius: 10px;
      background-color: #f8fafc;
      padding: 8px 14px;
      font-size: 11px;
      margin-bottom: 16px;
      color: #1e293b;
    }
    .doc-footer {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 24px;
      padding: 14px 4px 4px 4px;
    }
    .doc-sig-box {
      width: 42%;
    }
    .doc-sig-right {
      text-align: right;
    }
    .doc-sig-caption {
      font-size: 10.5px;
      font-weight: 700;
      color: ${config.accentTextColor};
      margin-bottom: 28px;
    }
    .doc-sig-line {
      border-top: 1px solid #94a3b8;
      padding-top: 5px;
      font-size: 10.5px;
      color: #475569;
    }
    .doc-footnote {
      margin-top: 10px;
      font-size: 9.5px;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="doc-page">
    <div class="doc-header">
      <div>
        <div class="doc-biz-name">${esc(model.business.name)}</div>
        <div class="doc-biz-meta">${businessMetaLines}</div>
      </div>
      <div class="doc-badge-col">
        <div class="doc-title-row">
          ${statusBadgeHtml}
          <div class="doc-title">${esc(config.docTitle)}</div>
        </div>
        <div class="doc-no-pill">${esc(config.docNoLabel)} ${esc(model.invoiceNo)}</div>
        <div class="doc-header-meta">
          <div><strong>DATE:</strong> ${esc(model.invoiceDate)}</div>
          <div>${esc(itemCountLabel)}</div>
        </div>
      </div>
    </div>

    <div class="doc-info-grid">
      <div class="doc-card doc-client-card">
        <div class="doc-card-label">${esc(config.clientSectionLabel)}</div>
        <div class="doc-client-name">${esc(model.client.name)}</div>
        ${model.client.address ? `<div class="doc-client-line">${esc(model.client.address)}</div>` : ""}
        ${model.client.phone ? `<div class="doc-client-line">Phone: ${esc(model.client.phone)}</div>` : ""}
        ${clientGstinHtml}
      </div>
      <div class="doc-card doc-meta-card">
        <div class="doc-card-label">${esc(config.metaSectionLabel)}</div>
        ${metaRowsHtml}
      </div>
    </div>

    <div class="doc-table-wrap">
      <table>
        <thead>
          <tr>
            <th class="col-desc" style="text-align:left;">Description</th>
            <th class="col-size">Sq.ft</th>
            <th class="col-qty">Qty</th>
            <th class="col-rate">Rate</th>
            <th class="col-amt">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows}
        </tbody>
      </table>
    </div>

    <div class="doc-summary-grid">
      <div class="doc-terms-card">
        <div class="doc-card-label">${esc(config.termsSectionLabel)}</div>
        <ol class="doc-terms-list">
          ${termsItemsHtml}
        </ol>
        ${bankDetailsBlock}
      </div>

      <div class="doc-totals-card">
        <div class="total-row">
          <span>Subtotal:</span>
          <span>₹ ${formatMoney(model.subtotal)}</span>
        </div>
        ${breakdownRows}
        ${config.settlementSubRowHtml ?? ""}
        <div class="grand-total-bar">
          <span>${esc(config.grandTotalLabel)}</span>
          <span>₹ ${formatMoney(model.grandTotal)}</span>
        </div>
      </div>
    </div>

    <div class="doc-words-strip">
      <strong>${esc(config.amountInWordsLabel)}</strong> ${esc(model.amountInWords)}
    </div>

    <div class="doc-footer">
      <div class="doc-sig-box">
        <div class="doc-sig-caption">${esc(config.leftSigCaption)}</div>
        <div class="doc-sig-line">${esc(config.leftSigLine)}</div>
      </div>
      <div class="doc-sig-box doc-sig-right">
        <div class="doc-sig-caption">For : ${esc(model.business.name)}</div>
        <div class="doc-sig-line">${esc(config.rightSigLine)}</div>
      </div>
    </div>
    <div class="doc-footnote">${esc(config.footnote)}</div>
  </div>
</body>
</html>`;
};

export const renderQuotationHtml = (model: PdfInvoiceModel): string =>
  renderModernDocumentHtml(model, {
    headTitlePrefix: "Quotation",
    docTitle: "QUOTATION",
    docNoLabel: "QUOTE NO:",
    headerGradient: "linear-gradient(135deg, #2b3d4f 0%, #3a5068 100%)",
    headerMetaColor: "#dce6f0",
    accentTextColor: "#2b3d4f",
    cardBorderColor: "#d8e2ec",
    tableHeaderBg: "#e8eef3",
    totalBarBg: "#2b3d4f",
    clientSectionLabel: "ESTIMATE FOR",
    showClientGstinFallback: false,
    metaSectionLabel: "QUOTATION DETAILS",
    metaRows: [
      { key: "Validity", value: "15 Days from Issue Date" },
      { key: "Measurement", value: "Actual Site Size" },
      { key: "Status", value: "Estimate Proposal" },
    ],
    termsSectionLabel: "TERMS & PROPOSAL NOTES",
    bankLabel: "Booking / Bank Details:",
    grandTotalLabel: "Estimated Total:",
    amountInWordsLabel: "Estimated Amount (in Words):",
    leftSigCaption: "Customer Approval",
    leftSigLine: "Accepted By / Date",
    rightSigLine: "Authorized Signatory",
    footnote: "Computer generated quotation proposal.",
    termsDocType: "QUOTE",
  });

const buildUnpaidInvoiceConfig = (): DocumentTemplateConfig => ({
  headTitlePrefix: "Invoice",
  docTitle: "INVOICE",
  docNoLabel: "INVOICE NO:",
  statusBadgeText: "PAYMENT DUE · UNPAID",
  statusBadgeBg: "rgba(255, 244, 229, 0.96)",
  statusBadgeBorder: "rgba(245, 158, 11, 0.55)",
  statusBadgeColor: "#9a3412",
  headerGradient: "linear-gradient(135deg, #2b3d4f 0%, #3a5068 100%)",
  headerMetaColor: "#dce6f0",
  accentTextColor: "#2b3d4f",
  cardBorderColor: "#d8e2ec",
  tableHeaderBg: "#e8eef3",
  totalBarBg: "#2b3d4f",
  clientSectionLabel: "BILL TO",
  showClientGstinFallback: true,
  metaSectionLabel: "PAYMENT DETAILS",
  metaRows: [
    { key: "Status", value: "Payment Due (UNPAID)" },
    { key: "Payment Mode", value: "Cash / UPI / Bank Transfer" },
    { key: "Due Terms", value: "Upon Completion / Receipt" },
  ],
  termsSectionLabel: "TERMS & CONDITIONS",
  bankLabel: "Bank Details:",
  grandTotalLabel: "Grand Total:",
  amountInWordsLabel: "Total Amount (in Words):",
  leftSigCaption: "Receiver's Signature",
  leftSigLine: "Work Completed & Billed",
  rightSigLine: "Authorised Signatory",
  footnote: "Computer generated invoice.",
  termsDocType: "INVOICE",
});

const buildPaidInvoiceConfig = (): DocumentTemplateConfig => ({
  headTitlePrefix: "Invoice Receipt",
  docTitle: "INVOICE",
  docNoLabel: "INVOICE NO:",
  statusBadgeText: "PAID · PAYMENT RECEIVED",
  statusBadgeBg: "rgba(232, 248, 237, 0.96)",
  statusBadgeBorder: "rgba(36, 138, 61, 0.45)",
  statusBadgeColor: "#14532d",
  headerGradient: "linear-gradient(135deg, #1f4d3a 0%, #2b634b 100%)",
  headerMetaColor: "#d7eee2",
  accentTextColor: "#1f513b",
  cardBorderColor: "#cce3d8",
  tableHeaderBg: "#e6f3ec",
  totalBarBg: "#1f513b",
  clientSectionLabel: "BILLED & RECEIVED FROM",
  showClientGstinFallback: true,
  metaSectionLabel: "PAYMENT RECEIPT DETAILS",
  metaRows: [
    { key: "Status", value: "PAID IN FULL" },
    { key: "Payment Mode", value: "Cash / UPI / Bank Transfer" },
    { key: "Balance Due", value: "₹ 0.00" },
  ],
  termsSectionLabel: "RECEIPT & HANDOVER NOTES",
  bankLabel: "Bank Details:",
  grandTotalLabel: "Grand Total (Paid):",
  settlementSubRowHtml: `<div class="total-row paid-balance-row">
          <span>Balance Due:</span>
          <span>₹ 0.00</span>
        </div>`,
  amountInWordsLabel: "Amount Received (in Words):",
  leftSigCaption: "Customer Acknowledgement",
  leftSigLine: "Material & Receipt Acknowledged",
  rightSigLine: "Authorised Signatory",
  footnote: "Computer generated paid invoice receipt.",
  termsDocType: "INVOICE",
});

export const renderInvoiceTaxHtml = (model: PdfInvoiceModel): string =>
  renderModernDocumentHtml(
    model,
    model.status === "PAID" ? buildPaidInvoiceConfig() : buildUnpaidInvoiceConfig(),
  );

export const renderInvoiceHtml = (model: PdfInvoiceModel): string =>
  model.docType === "QUOTE" ? renderQuotationHtml(model) : renderInvoiceTaxHtml(model);

/**
 * Convenience helper composing invoice/quotation mapping and HTML rendering.
 */
export const buildInvoiceHtml = (
  invoice: Invoice,
  settings: BusinessSettings,
  options: BuildInvoiceHtmlOptions = {},
): string => renderInvoiceHtml(mapInvoiceToPdfModel(invoice, settings, options));

// ---------------- Measurement, Cut-List & Purchase Plan HTML ----------------

const SHARED_PLAN_CSS = `
  @page { size: A4; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: Helvetica, Arial, sans-serif; font-size: 11px; color: #0f172a; margin: 0; }
  .banner { background: #2b3d4f; color: #fff; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; border-radius: 6px; margin-bottom: 12px; }
  .banner h1 { margin: 0; font-size: 18px; letter-spacing: 0.5px; }
  .meta { font-size: 10px; text-align: right; line-height: 1.4; }
  .card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; margin-bottom: 10px; page-break-inside: avoid; }
  h2 { font-size: 13px; color: #2b3d4f; margin: 14px 0 6px; text-transform: uppercase; letter-spacing: 0.5px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  th { background: #f1f5f9; color: #2b3d4f; font-size: 10px; text-transform: uppercase; text-align: left; padding: 6px 8px; border: 1px solid #cbd5e1; }
  td { padding: 6px 8px; border: 1px solid #e2e8f0; vertical-align: top; }
  .row-flex { display: flex; gap: 14px; align-items: center; }
  .diagram svg { width: 150px; height: 120px; display: block; }
  .muted { color: #64748b; font-size: 10px; }
  .badge { display: inline-block; background: #e2e8f0; color: #2b3d4f; padding: 2px 6px; border-radius: 4px; font-weight: bold; font-size: 10px; }
`;

/**
 * Renders an A4 Measurement Plan HTML with parametric SVG elevations and specs.
 */
export const buildMeasurementPlanHtml = (
  invoice: Invoice,
  settings: BusinessSettings,
  unit: DimensionUnit = "inch",
): string => {
  const esc = escapeHtml;
  const itemsHtml = (invoice.items ?? [])
    .map((item, idx) => {
      const typologySlug =
        item.spec?.typologySlug || resolveTypologyFromItemName(item.name).slug;
      const wLabel = formatDimension(item.length, unit);
      const hLabel = formatDimension(item.width, unit);
      const svg = renderDiagramSvgMarkup({
        typologySlug,
        widthInches: item.length,
        heightInches: item.width,
        widthLabel: wLabel,
        heightLabel: hLabel,
      });
      const specs = formatItemSpecLines(item.spec)
        .map((l) => `<div class="muted">${esc(l)}</div>`)
        .join("");

      return `<div class="card">
        <div class="row-flex">
          <div class="diagram">${svg}</div>
          <div style="flex:1">
            <div style="font-size:13px;font-weight:bold;color:#2b3d4f;">#${idx + 1} ${esc(item.name)}</div>
            <div style="margin:4px 0;"><span class="badge">${esc(wLabel)} × ${esc(hLabel)}</span> <span class="badge">Qty: ${item.quantity}</span> <span class="badge">Sqft: ${Number(item.totalSqft).toFixed(2)}</span></div>
            ${specs}
          </div>
        </div>
      </div>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8" /><title>Measurement Plan - ${esc(invoice.invoiceNo)}</title><style>${SHARED_PLAN_CSS}</style></head>
<body>
  <div class="banner">
    <div><h1>MEASUREMENT PLAN</h1><div class="muted" style="color:#cbd5e1;">${esc(settings.businessName)}</div></div>
    <div class="meta"><div><strong>Ref:</strong> ${esc(invoice.invoiceNo)}</div><div><strong>Client:</strong> ${esc(invoice.client?.fullName ?? "")}</div><div><strong>Date:</strong> ${esc(formatInvoiceDate(invoice.createdAt))}</div></div>
  </div>
  ${itemsHtml}
</body>
</html>`;
};

const renderBarPlansHtml = (
  barPlans: SectionNestingSummary[],
  unit: DimensionUnit,
): string => {
  const esc = escapeHtml;
  if (barPlans.length === 0) return "<p class='muted'>No aluminium cut pieces.</p>";

  return barPlans
    .map((sec) => {
      const barsRows = sec.barPlans
        .map((bar) => {
          const segs = bar.segments
            .map((s) => `${formatDimension(s.cutLengthInches, unit)}${s.label ? ` (${esc(s.label)})` : ""}`)
            .join(" + ");
          return `<tr>
            <td>Bar #${bar.barIndex} <span class="badge">${bar.source === "INVENTORY" ? "Shop Stock" : "New Bar"}</span></td>
            <td>${formatDimension(bar.stockLengthInches, unit)}</td>
            <td>${segs}</td>
            <td>${formatDimension(bar.wasteInches, unit)}${bar.reusableOffcutInches > 0 ? ` (Offcut: ${formatDimension(bar.reusableOffcutInches, unit)})` : ""}</td>
          </tr>`;
        })
        .join("");

      return `<div class="card">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
          <strong>${esc(sec.sectionName)} (${esc(sec.finishColor)})</strong>
          <span>Buy: <strong>${sec.newBarsToPurchase}</strong> | Stock Used: <strong>${sec.inventoryBarsUsed}</strong> | Yield: <strong>${sec.utilizationPercent}%</strong></span>
        </div>
        <table>
          <thead><tr><th>Bar</th><th>Stock Length</th><th>Cut Segments</th><th>Waste / Offcut</th></tr></thead>
          <tbody>${barsRows}</tbody>
        </table>
      </div>`;
    })
    .join("");
};

/**
 * Renders a standalone Quick Calculator Cut-List & Bar Nesting HTML document.
 */
export const buildCutListHtml = (
  title: string,
  cutList: ItemCutListResult,
  barPlans: SectionNestingSummary[],
  settings: BusinessSettings,
  unit: DimensionUnit = "inch",
): string => {
  const esc = escapeHtml;
  const wLabel = formatDimension(cutList.widthInches, unit);
  const hLabel = formatDimension(cutList.heightInches, unit);
  const svg = renderDiagramSvgMarkup({
    typologySlug: cutList.typologySlug,
    widthInches: cutList.widthInches,
    heightInches: cutList.heightInches,
    widthLabel: wLabel,
    heightLabel: hLabel,
  });

  const aluRows = cutList.aluminiumCuts
    .map(
      (c) => `<tr><td>${esc(c.sectionName)}</td><td>${esc(c.role)}</td><td>${esc(c.finishColor)}</td><td>${formatDimension(c.lengthInches, unit)}</td><td>${c.quantity}</td></tr>`,
    )
    .join("");

  const glassRows = cutList.glassCuts
    .map(
      (g) => `<tr><td>${esc(g.label)}</td><td>${formatDimension(g.widthInches, unit)} × ${formatDimension(g.heightInches, unit)}</td><td>${g.quantity}</td><td>${g.areaSqft.toFixed(2)} sqft</td></tr>`,
    )
    .join("");

  const panelRows = cutList.panelCuts
    .map(
      (p) => `<tr><td>${esc(p.material)} - ${esc(p.label)}</td><td>${formatDimension(p.widthInches, unit)} × ${formatDimension(p.heightInches, unit)}</td><td>${p.quantity}</td><td>${p.areaSqft.toFixed(2)} sqft</td></tr>`,
    )
    .join("");

  const hwRows = cutList.hardwareItems
    .map((h) => `<tr><td>${esc(h.name)}</td><td>${h.quantity} ${esc(h.unit)}</td></tr>`)
    .join("");

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8" /><title>Cut List - ${esc(title)}</title><style>${SHARED_PLAN_CSS}</style></head>
<body>
  <div class="banner">
    <div><h1>CUT-LIST &amp; NESTING PLAN</h1><div class="muted" style="color:#cbd5e1;">${esc(settings.businessName)}</div></div>
    <div class="meta"><div><strong>${esc(title)}</strong></div><div>${esc(wLabel)} × ${esc(hLabel)} | Qty: ${cutList.quantity}</div><div>Billable Area: ${cutList.billableSqft.toFixed(2)} sqft</div></div>
  </div>
  <div class="card row-flex">
    <div class="diagram">${svg}</div>
    <div style="flex:1">
      <div style="font-size:14px;font-weight:bold;color:#2b3d4f;">${esc(cutList.typologyTitle)}</div>
      <div class="muted" style="margin-top:4px;">Raw Sqft: ${cutList.rawSqft.toFixed(2)} | Billable Sqft: ${cutList.billableSqft.toFixed(2)} | Sealant: ${cutList.sealantRunningFeet.toFixed(2)} rft</div>
    </div>
  </div>
  <h2>Aluminium Cut Pieces</h2>
  <table><thead><tr><th>Section</th><th>Role</th><th>Finish</th><th>Length</th><th>Qty</th></tr></thead><tbody>${aluRows}</tbody></table>
  ${glassRows || panelRows ? `<h2>Glass &amp; Panel Cuts</h2><table><thead><tr><th>Material / Item</th><th>Size</th><th>Qty</th><th>Area</th></tr></thead><tbody>${glassRows}${panelRows}</tbody></table>` : ""}
  ${hwRows ? `<h2>Hardware Estimate</h2><table><thead><tr><th>Accessory</th><th>Qty</th></tr></thead><tbody>${hwRows}</tbody></table>` : ""}
  <h2>1D Stock Bar Nesting</h2>
  ${renderBarPlansHtml(barPlans, unit)}
</body>
</html>`;
};

export interface PurchasePlanPdfInput {
  summary: ProjectMaterialSummary;
  barPlans: SectionNestingSummary[];
  acpPlan: AcpSheetPlan;
  jaliPlan: JaliRollPlan;
}

/**
 * Renders an aggregated Project Purchase & Material Plan HTML document.
 */
export const buildPurchasePlanHtml = (
  title: string,
  plan: PurchasePlanPdfInput,
  settings: BusinessSettings,
  unit: DimensionUnit = "inch",
): string => {
  const esc = escapeHtml;
  const purchaseRows = plan.barPlans
    .map(
      (b) => `<tr><td>${esc(b.sectionName)}</td><td>${esc(b.finishColor)}</td><td>${formatDimension(b.stockLengthInches, unit)}</td><td><strong>${b.newBarsToPurchase}</strong></td><td>${b.inventoryBarsUsed}</td><td>${b.utilizationPercent}%</td></tr>`,
    )
    .join("");

  const glassRows = plan.summary.glassCuts
    .map(
      (g) => `<tr><td>${esc(g.label)}</td><td>${formatDimension(g.widthInches, unit)} × ${formatDimension(g.heightInches, unit)}</td><td>${g.quantity}</td><td>${g.areaSqft.toFixed(2)} sqft</td></tr>`,
    )
    .join("");

  const hwRows = plan.summary.hardwareItems
    .map((h) => `<tr><td>${esc(h.name)}</td><td>${h.quantity} ${esc(h.unit)}</td></tr>`)
    .join("");

  return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8" /><title>Purchase Plan - ${esc(title)}</title><style>${SHARED_PLAN_CSS}</style></head>
<body>
  <div class="banner">
    <div><h1>MATERIAL &amp; PURCHASE PLAN</h1><div class="muted" style="color:#cbd5e1;">${esc(settings.businessName)}</div></div>
    <div class="meta"><div><strong>${esc(title)}</strong></div><div>Units: ${plan.summary.totalUnits} | Area: ${plan.summary.totalBillableSqft.toFixed(2)} sqft</div><div>Sealant: ${plan.summary.totalSealantRunningFeet.toFixed(2)} rft</div></div>
  </div>
  <h2>Aluminium Bars to Purchase</h2>
  <table><thead><tr><th>Section</th><th>Finish</th><th>Bar Length</th><th>New Bars</th><th>From Stock</th><th>Yield</th></tr></thead><tbody>${purchaseRows || "<tr><td colspan='6'>No aluminium bars required.</td></tr>"}</tbody></table>
  ${plan.acpPlan.sheetsRequired > 0 || plan.jaliPlan.rollsRequired > 0 ? `<h2>ACP Sheets &amp; Mosquito Mesh Rolls</h2><div class="card">${plan.acpPlan.sheetsRequired > 0 ? `<div><strong>ACP Sheets (${plan.acpPlan.sheetWidthInches}"×${plan.acpPlan.sheetHeightInches}"):</strong> ${plan.acpPlan.sheetsRequired} sheet(s) (${plan.acpPlan.utilizationPercent}% yield)</div>` : ""}${plan.jaliPlan.rollsRequired > 0 ? `<div><strong>Mesh / Jali (${plan.jaliPlan.rollWidthInches}" width):</strong> ${plan.jaliPlan.totalLinearFeet} ft (${plan.jaliPlan.rollsRequired} roll(s))</div>` : ""}</div>` : ""}
  ${glassRows ? `<h2>Glass Cut Schedule</h2><table><thead><tr><th>Type</th><th>Cut Size</th><th>Qty</th><th>Area</th></tr></thead><tbody>${glassRows}</tbody></table>` : ""}
  ${hwRows ? `<h2>Hardware &amp; Accessories</h2><table><thead><tr><th>Item</th><th>Qty</th></tr></thead><tbody>${hwRows}</tbody></table>` : ""}
  <h2>Bar-by-Bar Cutting Layout</h2>
  ${renderBarPlansHtml(plan.barPlans, unit)}
</body>
</html>`;
};
