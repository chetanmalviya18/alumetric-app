import { describe, expect, it } from "vitest";
import { aggregateProjectCutList, generateItemCutList } from "../cutListEngine";
import { ValidationError } from "../errors";
import { optimizeAcpSheetLayout, optimizeBarNesting, optimizeJaliRollLayout } from "../nestingEngine";
import {
  buildCutListHtml,
  buildInvoiceHtml,
  buildMeasurementPlanHtml,
  buildPurchasePlanHtml,
  escapeHtml,
  mapInvoiceToPdfModel,
} from "../pdfTemplate";
import { BusinessSettings, Invoice } from "../types";

const sampleSettings: BusinessSettings = {
  businessName: "Jai Ambaji Aluminium",
  address: "Kenpura Road, Rani, Rajasthan",
  phone: "+91 9784060243",
  email: "jaiambaji@example.com",
  gstin: "08AAAAA0000A1Z5",
  invoicePrefix: "INV-",
  currency: "INR",
  bankDetails: "HDFC Bank | A/C: 123456 | IFSC: HDFC0000123",
  darkMode: false,
};

const sampleInvoice: Invoice = {
  id: "inv-1",
  invoiceNo: "INV-0001",
  status: "UNPAID",
  clientAddress: "Pali Road <Main>",
  discount: 500,
  advancePayment: 1000,
  subtotal: 6000,
  grandTotal: 4500,
  clientId: "cli-1",
  createdAt: "2026-12-07T10:00:00.000Z",
  updatedAt: "2026-12-07T10:00:00.000Z",
  client: {
    id: "cli-1",
    fullName: 'Ramesh & Sons "Glass"',
    phoneNo: "+91 9876543210",
    gstin: "08BBBBB1111B1Z9",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    deletedAt: null,
  },
  items: [
    {
      id: "item-1",
      invoiceId: "inv-1",
      name: "<script>alert(1)</script> Window",
      length: 5,
      width: 4,
      rate: 300,
      quantity: 1,
      totalSqft: 20,
      total: 6000,
    },
  ],
};

describe("pdfTemplate", () => {
  it("escapes HTML special characters", () => {
    expect(escapeHtml(`<script>"a" & 'b'</script>`)).toBe(
      "&lt;script&gt;&quot;a&quot; &amp; &#39;b&#39;&lt;/script&gt;",
    );
  });

  it("maps invoice and business settings into PdfInvoiceModel", () => {
    const model = mapInvoiceToPdfModel(sampleInvoice, sampleSettings);

    expect(model.invoiceNo).toBe("INV-0001");
    expect(model.invoiceDate).toBe("2026-12-07");
    expect(model.business.gstin).toBe("08AAAAA0000A1Z5");
    expect(model.client.gstin).toBe("08BBBBB1111B1Z9");
    expect(model.discount).toBe(500);
    expect(model.advancePayment).toBe(1000);
    expect(model.amountInWords).toBe(
      "RUPEES FOUR THOUSAND FIVE HUNDRED ONLY",
    );
  });

  it("throws when invoice client is missing", () => {
    expect(() =>
      mapInvoiceToPdfModel({ ...sampleInvoice, client: undefined }, sampleSettings),
    ).toThrow(ValidationError);
  });

  it("renders escaped HTML with discount, advance payment, GSTIN, and bank details", () => {
    const html = buildInvoiceHtml(sampleInvoice, sampleSettings);

    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt; Window");
    expect(html).toContain("Pali Road &lt;Main&gt;");
    expect(html).toContain("Ramesh &amp; Sons &quot;Glass&quot;");
    expect(html).toContain("08AAAAA0000A1Z5");
    expect(html).toContain("08BBBBB1111B1Z9");
    expect(html).toContain("Discount:");
    expect(html).toContain("Advance Paid:");
    expect(html).toContain("HDFC Bank | A/C: 123456 | IFSC: HDFC0000123");
    expect(html).toContain("RUPEES FOUR THOUSAND FIVE HUNDRED ONLY");
  });

  it("renders HTML-escaped fabrication specifications and inch dimensions", () => {
    const html = buildInvoiceHtml(
      {
        ...sampleInvoice,
        items: [
          {
            ...sampleInvoice.items![0],
            spec: {
              itemType: "Sliding window",
              category: "Ind Window 18mm Sliding",
              color: "Coco <Dark>",
              pipeDetail: "40mm Handle",
              floorLocation: "First Floor",
              roomLocation: "Bedroom",
              hardware: {
                bearing: "Standard Bearing",
                lock: "Star Lock",
                woolPile: true,
                screwCount: 16,
                gasket: "EPDM",
              },
            },
          },
        ],
      },
      sampleSettings,
    );

    expect(html).toContain("Color: Coco &lt;Dark&gt; | Pipe: 40mm Handle");
    expect(html).toContain("Location: First Floor • Bedroom");
    expect(html).toContain(
      "Hardware: Bearing: Standard Bearing, Lock: Star Lock, Wool Pile, Screws: 16, Gasket: EPDM",
    );
    expect(html).toContain(`5&quot; × 4&quot;`);
  });

  it("renders Quotation HTML with proposal layout, GST, extra charges, custom terms, and inline SVG diagrams", () => {
    const quoteHtml = buildInvoiceHtml(
      {
        ...sampleInvoice,
        invoiceNo: "QT-0001",
        docType: "QUOTE",
        gstMode: "CGST_SGST",
        gstRate: 18,
        gstAmount: 1080,
        extraCharges: [{ id: "e1", label: "Installation", amount: 500 }],
        termsText: "Valid for 15 days\n50% advance",
      },
      sampleSettings,
      { includeDiagrams: true },
    );

    expect(quoteHtml).toContain("QUOTATION");
    expect(quoteHtml).toContain("QUOTE NO:");
    expect(quoteHtml).toContain("ESTIMATE FOR");
    expect(quoteHtml).toContain("QUOTATION DETAILS");
    expect(quoteHtml).toContain("CGST (9%):");
    expect(quoteHtml).toContain("SGST (9%):");
    expect(quoteHtml).toContain("Installation:");
    expect(quoteHtml).toContain("Estimated Total:");
    expect(quoteHtml).toContain("Valid for 15 days");
    expect(quoteHtml).toContain("Customer Approval");
    expect(quoteHtml).toContain("<svg ");
    expect(quoteHtml).not.toContain("Payment Mode: Cash / UPI / Bank Transfer");
  });

  it("renders Quotation default terms when termsText is omitted and omits invoice demand wording", () => {
    const quoteHtml = buildInvoiceHtml(
      {
        ...sampleInvoice,
        invoiceNo: "QT-0002",
        docType: "QUOTE",
        termsText: undefined,
      },
      sampleSettings,
    );

    expect(quoteHtml).toContain("This quotation is valid for 15 days from the issue date.");
    expect(quoteHtml).toContain("Final billing will be based on actual site measurements");
    expect(quoteHtml).not.toContain("Sold goods are not returnable");
    expect(quoteHtml).not.toContain("Payment Mode:");
  });

  it("renders modern Unpaid Invoice HTML when work is completed and awaiting payment", () => {
    const unpaidHtml = buildInvoiceHtml(
      {
        ...sampleInvoice,
        status: "UNPAID",
      },
      sampleSettings,
      { includeDiagrams: true },
    );

    expect(unpaidHtml).toContain("INVOICE");
    expect(unpaidHtml).toContain("INVOICE NO:");
    expect(unpaidHtml).toContain("PAYMENT DUE · UNPAID");
    expect(unpaidHtml).toContain("BILL TO");
    expect(unpaidHtml).toContain("PAYMENT DETAILS");
    expect(unpaidHtml).toContain("Cash / UPI / Bank Transfer");
    expect(unpaidHtml).toContain("Grand Total:");
    expect(unpaidHtml).toContain("Sold goods are not returnable");
    expect(unpaidHtml).toContain("Authorised Signatory");
    expect(unpaidHtml).toContain("<svg ");
    expect(unpaidHtml).not.toContain("border: 2px solid #000");
    expect(unpaidHtml).not.toContain("PAID · PAYMENT RECEIVED");
  });

  it("renders modern Paid Invoice receipt HTML when payment is received", () => {
    const paidHtml = buildInvoiceHtml(
      {
        ...sampleInvoice,
        invoiceNo: "INV-0002",
        status: "PAID",
      },
      sampleSettings,
      { includeDiagrams: true },
    );

    expect(paidHtml).toContain("INVOICE");
    expect(paidHtml).toContain("INVOICE NO:");
    expect(paidHtml).toContain("PAID · PAYMENT RECEIVED");
    expect(paidHtml).toContain("BILLED &amp; RECEIVED FROM");
    expect(paidHtml).toContain("PAYMENT RECEIPT DETAILS");
    expect(paidHtml).toContain("PAID IN FULL");
    expect(paidHtml).toContain("Balance Due");
    expect(paidHtml).toContain("₹ 0.00");
    expect(paidHtml).toContain("Grand Total (Paid):");
    expect(paidHtml).toContain("Payment received in full against completed fabrication work.");
    expect(paidHtml).toContain("Customer Acknowledgement");
    expect(paidHtml).not.toContain("interest @ 18% p.a.");
    expect(paidHtml).not.toContain("border: 2px solid #000");
  });

  it("renders totalSqftSum (sqft × qty) consistently in PDF header metadata", () => {
    const html = buildInvoiceHtml(
      {
        ...sampleInvoice,
        items: [
          {
            ...sampleInvoice.items![0],
            quantity: 3,
            totalSqft: 20,
            total: 18000,
          },
        ],
      },
      sampleSettings,
    );

    expect(html).toContain("1 Item · 3 Units · 60.00 Sq.ft");
  });

  it("renders Measurement Plan, Cut-List, and Purchase Plan HTML documents", () => {
    const measurementHtml = buildMeasurementPlanHtml(sampleInvoice, sampleSettings);
    expect(measurementHtml).toContain("MEASUREMENT PLAN");
    expect(measurementHtml).toContain("<svg ");

    const cutList = generateItemCutList({
      typologySlug: "sliding_18mm_3t_mesh",
      widthInches: 60,
      heightInches: 48,
      quantity: 1,
      finishColor: "White",
    });
    const barPlans = optimizeBarNesting(cutList.aluminiumCuts);
    const cutListHtml = buildCutListHtml("Hall Window", cutList, barPlans, sampleSettings);
    expect(cutListHtml).toContain("CUT-LIST &amp; NESTING PLAN");
    expect(cutListHtml).toContain("18mm 3-Track Outer");

    const summary = aggregateProjectCutList([cutList]);
    const purchaseHtml = buildPurchasePlanHtml(
      "INV-0001",
      {
        summary,
        barPlans,
        acpPlan: optimizeAcpSheetLayout([]),
        jaliPlan: optimizeJaliRollLayout(summary.panelCuts.filter((p) => p.material === "Mesh")),
      },
      sampleSettings,
    );
    expect(purchaseHtml).toContain("MATERIAL &amp; PURCHASE PLAN");
    expect(purchaseHtml).toContain("Mesh / Jali");
  });
});
