import { CalculatedInvoiceItem, InvoiceItemInput } from "./types";

export interface InvoiceCalculationSummary {
  items: CalculatedInvoiceItem[];
  totalSqftSum: number;
  subtotal: number;
  discount: number;
  advancePayment: number;
  grandTotal: number;
}

/**
 * Rounds a finite number deterministically to 2 decimal places.
 */
export const round2 = (value: number): number => {
  if (!Number.isFinite(value)) {
    return 0;
  }
  const sign = value < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(value) + Number.EPSILON) * 100)) / 100;
};

/**
 * Computes per-unit square footage and line-item total.
 */
export const calculateItem = (
  item: InvoiceItemInput,
): CalculatedInvoiceItem => {
  const totalSqft = round2(item.length * item.width);
  const total = round2(totalSqft * item.rate * item.quantity);

  return {
    name: item.name.trim(),
    length: round2(item.length),
    width: round2(item.width),
    rate: round2(item.rate),
    quantity: item.quantity,
    totalSqft,
    total,
    spec: item.spec ?? null,
  };
};

/**
 * Computes item metrics, total fabricated sqft, subtotal, and grand total.
 */
export const calculateInvoiceTotals = (
  items: InvoiceItemInput[],
  discount = 0,
  advancePayment = 0,
): InvoiceCalculationSummary => {
  const calculatedItems = items.map(calculateItem);

  const totalSqftSum = round2(
    calculatedItems.reduce(
      (sum, item) => sum + item.totalSqft * item.quantity,
      0,
    ),
  );
  const subtotal = round2(
    calculatedItems.reduce((sum, item) => sum + item.total, 0),
  );
  const normalizedDiscount = round2(discount);
  const normalizedAdvance = round2(advancePayment);
  const grandTotal = round2(
    subtotal - normalizedDiscount - normalizedAdvance,
  );

  return {
    items: calculatedItems,
    totalSqftSum,
    subtotal,
    discount: normalizedDiscount,
    advancePayment: normalizedAdvance,
    grandTotal,
  };
};
