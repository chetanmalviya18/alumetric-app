import { describe, expect, it } from "vitest";
import {
  calculateDocumentTotals,
  sanitizeNonNegativeMoney,
  splitGstAmount,
} from "../quotationMath";

describe("quotationMath", () => {
  it("matches base invoice totals when GST and extra charges are omitted", () => {
    const summary = calculateDocumentTotals(
      [
        { name: "Window", length: 5, width: 4, rate: 300, quantity: 2 },
        { name: "Door", length: 7, width: 3, rate: 400, quantity: 1 },
      ],
      { discount: 500, advancePayment: 2000 },
    );

    expect(summary.totalSqftSum).toBe(61);
    expect(summary.subtotal).toBe(20400);
    expect(summary.extraChargesTotal).toBe(0);
    expect(summary.taxableAmount).toBe(19900);
    expect(summary.gstAmount).toBe(0);
    expect(summary.totalBeforeAdvance).toBe(19900);
    expect(summary.balanceDue).toBe(17900);
    expect(summary.grandTotal).toBe(17900);
  });

  it("computes CGST + SGST split and extra charges accurately", () => {
    const summary = calculateDocumentTotals(
      [{ name: "Sliding Window", length: 10, width: 1, rate: 1000, quantity: 1 }],
      {
        discount: 500,
        advancePayment: 3000,
        extraCharges: [
          { id: "1", label: " Installation ", amount: 1200 },
          { id: "2", label: "Transport", amount: 300 },
          { id: "3", label: "   ", amount: 999 },
        ],
        gstMode: "CGST_SGST",
        gstRate: 18,
      },
    );

    // Subtotal 10000 + extras 1500 - discount 500 = 11000 taxable
    // 18% GST = 1980 -> 990 CGST + 990 SGST
    // Total = 12980, balanceDue = 9980
    expect(summary.extraCharges).toHaveLength(2);
    expect(summary.extraChargesTotal).toBe(1500);
    expect(summary.taxableAmount).toBe(11000);
    expect(summary.gstAmount).toBe(1980);
    expect(summary.cgstAmount).toBe(990);
    expect(summary.sgstAmount).toBe(990);
    expect(summary.igstAmount).toBe(0);
    expect(summary.totalBeforeAdvance).toBe(12980);
    expect(summary.balanceDue).toBe(9980);
  });

  it("handles odd-paise CGST/SGST split without losing 1 paisa and IGST mode", () => {
    const cgstOdd = calculateDocumentTotals(
      [{ name: "Sample", length: 1, width: 1, rate: 0.17, quantity: 1 }],
      { gstMode: "CGST_SGST", gstRate: 18 },
    );
    // 18% of 0.17 = 0.0306 -> 0.03; split -> 0.02 + 0.01 = 0.03
    expect(cgstOdd.gstAmount).toBe(0.03);
    expect(cgstOdd.cgstAmount + cgstOdd.sgstAmount).toBe(0.03);

    const igst = calculateDocumentTotals(
      [{ name: "Partition", length: 5, width: 4, rate: 500, quantity: 1 }],
      { gstMode: "IGST", gstRate: 18 },
    );
    expect(igst.igstAmount).toBe(1800);
    expect(igst.cgstAmount).toBe(0);
    expect(igst.sgstAmount).toBe(0);
    expect(igst.totalBeforeAdvance).toBe(11800);
  });

  it("clamps taxable amount to 0 for GST when discount exceeds subtotal", () => {
    const summary = calculateDocumentTotals(
      [{ name: "Item", length: 2, width: 2, rate: 100, quantity: 1 }],
      { discount: 600, gstMode: "IGST", gstRate: 18 },
    );

    expect(summary.taxableAmount).toBe(0);
    expect(summary.gstAmount).toBe(0);
  });

  it("splits GST consistently and sanitizes negative/invalid preview money values", () => {
    expect(splitGstAmount(0.03, "CGST_SGST")).toEqual({
      cgstAmount: 0.02,
      sgstAmount: 0.01,
      igstAmount: 0,
    });
    expect(splitGstAmount(1800, "IGST")).toEqual({
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 1800,
    });
    expect(splitGstAmount(1800, "NONE")).toEqual({
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
    });
    expect(sanitizeNonNegativeMoney(-250)).toBe(0);
    expect(sanitizeNonNegativeMoney(Number.NaN)).toBe(0);
    expect(sanitizeNonNegativeMoney(199.995)).toBe(200);
  });
});
