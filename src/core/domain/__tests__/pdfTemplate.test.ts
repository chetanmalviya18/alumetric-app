import { describe, expect, it } from "vitest";
import { ValidationError } from "../errors";
import {
  buildInvoiceHtml,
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
});
