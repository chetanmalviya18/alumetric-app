import {
  calculateInvoiceTotals,
  InvoiceCalculationSummary,
  round2,
} from "./invoiceCalculator";
import { InvoiceItemInput } from "./types";

export type DocumentType = "INVOICE" | "QUOTE";
export type GstMode = "NONE" | "CGST_SGST" | "IGST";

export interface ExtraChargeLine {
  id: string;
  label: string;
  amount: number;
}

export interface DocumentCalculationOptions {
  discount?: number;
  advancePayment?: number;
  extraCharges?: ExtraChargeLine[];
  gstMode?: GstMode;
  gstRate?: number;
}

export interface DocumentCalculationSummary extends InvoiceCalculationSummary {
  extraCharges: ExtraChargeLine[];
  extraChargesTotal: number;
  taxableAmount: number;
  gstMode: GstMode;
  gstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  gstAmount: number;
  totalBeforeAdvance: number;
  balanceDue: number;
}

/**
 * Normalizes a monetary input so NaN/Infinity/negative values clamp safely to 0.
 */
export const sanitizeNonNegativeMoney = (value: number): number =>
  Number.isFinite(value) && value > 0 ? round2(value) : 0;

/**
 * Splits a total GST amount into CGST/SGST (exact paise conservation) or IGST components.
 */
export const splitGstAmount = (
  gstAmount: number,
  gstMode: GstMode,
): { cgstAmount: number; sgstAmount: number; igstAmount: number } => {
  const safeGst = sanitizeNonNegativeMoney(gstAmount);
  if (safeGst === 0 || gstMode === "NONE") {
    return { cgstAmount: 0, sgstAmount: 0, igstAmount: 0 };
  }
  if (gstMode === "CGST_SGST") {
    const cgstAmount = round2(safeGst / 2);
    const sgstAmount = round2(safeGst - cgstAmount);
    return { cgstAmount, sgstAmount, igstAmount: 0 };
  }
  return { cgstAmount: 0, sgstAmount: 0, igstAmount: safeGst };
};

/**
 * Calculates full quotation/invoice totals including extra charges, discount,
 * optional GST split (CGST+SGST or IGST), and balance due after advance payment.
 */
export const calculateDocumentTotals = (
  items: InvoiceItemInput[],
  options: DocumentCalculationOptions = {},
): DocumentCalculationSummary => {
  const discount = options.discount ?? 0;
  const advancePayment = options.advancePayment ?? 0;
  const gstMode: GstMode = options.gstMode ?? "NONE";
  const rawGstRate = options.gstRate ?? 0;
  const gstRate =
    gstMode === "NONE" || !Number.isFinite(rawGstRate) || rawGstRate < 0
      ? 0
      : round2(rawGstRate);

  const base = calculateInvoiceTotals(items, discount, advancePayment);

  const normalizedExtras: ExtraChargeLine[] = (options.extraCharges ?? [])
    .map((line) => ({
      id: line.id,
      label: line.label.trim(),
      amount: round2(Number.isFinite(line.amount) ? line.amount : 0),
    }))
    .filter((line) => line.label.length > 0 && line.amount !== 0);

  const extraChargesTotal = round2(
    normalizedExtras.reduce((sum, line) => sum + line.amount, 0),
  );

  const rawTaxable = round2(base.subtotal + extraChargesTotal - base.discount);
  const taxableAmount = Math.max(0, rawTaxable);

  const gstAmount =
    gstMode === "NONE" || gstRate === 0
      ? 0
      : round2((taxableAmount * gstRate) / 100);

  const { cgstAmount, sgstAmount, igstAmount } = splitGstAmount(
    gstAmount,
    gstMode,
  );

  const totalBeforeAdvance = round2(rawTaxable + gstAmount);
  const balanceDue = round2(totalBeforeAdvance - base.advancePayment);

  return {
    items: base.items,
    totalSqftSum: base.totalSqftSum,
    subtotal: base.subtotal,
    discount: base.discount,
    advancePayment: base.advancePayment,
    extraCharges: normalizedExtras,
    extraChargesTotal,
    taxableAmount,
    gstMode,
    gstRate,
    cgstAmount,
    sgstAmount,
    igstAmount,
    gstAmount,
    totalBeforeAdvance,
    balanceDue,
    grandTotal: balanceDue,
  };
};
