import { BusinessSettings, Invoice, ISettingsRepository } from "@/core/domain";
import { describe, expect, it, vi } from "vitest";
import { IPdfAdapter, PdfService } from "../PdfService";

const settings: BusinessSettings = {
  businessName: "AluMetric Works",
  address: "Rani, Rajasthan",
  phone: "9784060243",
  email: "info@alumetric.in",
  gstin: "",
  invoicePrefix: "INV-",
  currency: "INR",
  bankDetails: "",
  darkMode: false,
};

const invoice: Invoice = {
  id: "inv-1",
  invoiceNo: "INV/0001",
  status: "UNPAID",
  clientAddress: "Pali",
  discount: 0,
  advancePayment: 0,
  subtotal: 3000,
  grandTotal: 3000,
  clientId: "cli-1",
  createdAt: "2026-12-07T00:00:00.000Z",
  updatedAt: "2026-12-07T00:00:00.000Z",
  client: {
    id: "cli-1",
    fullName: "Ramesh Kumar",
    phoneNo: "9876543210",
    gstin: null,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    deletedAt: null,
  },
  items: [
    {
      id: "item-1",
      invoiceId: "inv-1",
      name: "Sliding Window",
      length: 5,
      width: 2,
      rate: 300,
      quantity: 1,
      totalSqft: 10,
      total: 3000,
    },
  ],
};

describe("PdfService", () => {
  it("generates sanitized PDF filename using persisted settings and shares it", async () => {
    const settingsRepo: ISettingsRepository = {
      get: vi.fn(async () => settings),
      save: vi.fn(async (s) => s),
    };

    const adapter: IPdfAdapter = {
      createPdfFromHtml: vi.fn(async (_html, fileName) => `file:///cache/${fileName}`),
      sharePdf: vi.fn(async () => true),
    };

    const pdfService = new PdfService(adapter, settingsRepo);
    const result = await pdfService.shareInvoicePdf(invoice);

    expect(result).toEqual({
      uri: "file:///cache/Invoice-INV-0001.pdf",
      fileName: "Invoice-INV-0001.pdf",
      shared: true,
    });
    expect(adapter.createPdfFromHtml).toHaveBeenCalledWith(
      expect.stringContaining("AluMetric Works"),
      "Invoice-INV-0001.pdf",
    );
    expect(adapter.sharePdf).toHaveBeenCalledWith(
      "file:///cache/Invoice-INV-0001.pdf",
      "Invoice #INV/0001",
    );
  });
});
