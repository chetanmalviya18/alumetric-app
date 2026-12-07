import {
  buildInvoiceHtml,
  Invoice,
  ISettingsRepository,
} from "@/core/domain";

export interface IPdfAdapter {
  createPdfFromHtml(html: string, fileName: string): Promise<string>;
  sharePdf(uri: string, dialogTitle: string): Promise<boolean>;
}

export interface GeneratedPdfResult {
  uri: string;
  fileName: string;
}

export interface SharedPdfResult extends GeneratedPdfResult {
  shared: boolean;
}

const sanitizeFilePart = (value: string): string =>
  value.replace(/[^a-zA-Z0-9_-]/g, "-");

export class PdfService {
  constructor(
    private readonly adapter: IPdfAdapter,
    private readonly settingsRepo: ISettingsRepository,
  ) {}

  async generateInvoicePdf(invoice: Invoice): Promise<GeneratedPdfResult> {
    const settings = await this.settingsRepo.get();
    const html = buildInvoiceHtml(invoice, settings);
    const fileName = `Invoice-${sanitizeFilePart(invoice.invoiceNo)}.pdf`;
    const uri = await this.adapter.createPdfFromHtml(html, fileName);
    return { uri, fileName };
  }

  async shareInvoicePdf(invoice: Invoice): Promise<SharedPdfResult> {
    const { uri, fileName } = await this.generateInvoicePdf(invoice);
    const shared = await this.adapter.sharePdf(
      uri,
      `Invoice #${invoice.invoiceNo}`,
    );
    return { uri, fileName, shared };
  }
}
