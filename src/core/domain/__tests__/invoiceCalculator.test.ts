import { describe, expect, it } from "vitest";
import {
  calculateInvoiceTotals,
  calculateItem,
  calculateTotalSqftSum,
  round2,
} from "../invoiceCalculator";

describe("invoiceCalculator", () => {
  it("rounds floating point edge cases deterministically", () => {
    expect(round2(1.005)).toBe(1.01);
    expect(round2(10.234)).toBe(10.23);
    expect(round2(-12.345)).toBe(-12.35);
    expect(round2(Number.NaN)).toBe(0);
  });

  it("calculates item totalSqft and line total accurately", () => {
    const item = calculateItem({
      name: "  Sliding Window  ",
      length: 4.5,
      width: 3.25,
      rate: 320,
      quantity: 2,
    });

    expect(item.name).toBe("Sliding Window");
    expect(item.totalSqft).toBe(14.63);
    expect(item.total).toBe(9363.2);
  });

  it("calculates invoice totalSqftSum, subtotal, and grandTotal with deductions", () => {
    const summary = calculateInvoiceTotals(
      [
        { name: "Window", length: 5, width: 4, rate: 300, quantity: 2 },
        { name: "Door", length: 7, width: 3, rate: 400, quantity: 1 },
      ],
      500,
      2000,
    );

    expect(summary.totalSqftSum).toBe(61); // (20 * 2) + (21 * 1)
    expect(summary.subtotal).toBe(20400); // 12000 + 8400
    expect(summary.discount).toBe(500);
    expect(summary.advancePayment).toBe(2000);
    expect(summary.grandTotal).toBe(17900);
  });

  it("sums totalSqft across item quantities consistently via calculateTotalSqftSum", () => {
    expect(
      calculateTotalSqftSum([
        { totalSqft: 12.5, quantity: 3 },
        { totalSqft: 8.25, quantity: 2 },
      ]),
    ).toBe(54);
  });

  it("preserves already-calculated totalSqft when passing InvoiceItem rows into calculateItem", () => {
    const recalculated = calculateItem({
      name: "Sliding window",
      length: 48,
      width: 36,
      rate: 300,
      quantity: 2,
      totalSqft: 12,
    });

    expect(recalculated.totalSqft).toBe(12);
    expect(recalculated.total).toBe(7200);
  });
});
