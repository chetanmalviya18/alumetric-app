import {
  buildCutListHtml,
  buildInvoiceHtml,
  BuildInvoiceHtmlOptions,
  buildMeasurementPlanHtml,
  buildPurchasePlanHtml,
  DimensionUnit,
  Invoice,
  ISettingsRepository,
  ItemCutListResult,
  PurchasePlanPdfInput,
  SectionNestingSummary,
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

  async generateInvoicePdf(
    invoice: Invoice,
    options: BuildInvoiceHtmlOptions = {},
  ): Promise<GeneratedPdfResult> {
    const settings = await this.settingsRepo.get();
    const html = buildInvoiceHtml(invoice, settings, options);
    const prefix = invoice.docType === "QUOTE" ? "Quotation" : "Invoice";
    const fileName = `${prefix}-${sanitizeFilePart(invoice.invoiceNo)}.pdf`;
    const uri = await this.adapter.createPdfFromHtml(html, fileName);
    return { uri, fileName };
  }

  async shareInvoicePdf(
    invoice: Invoice,
    options: BuildInvoiceHtmlOptions = {},
  ): Promise<SharedPdfResult> {
    const { uri, fileName } = await this.generateInvoicePdf(invoice, options);
    const label = invoice.docType === "QUOTE" ? "Quotation" : "Invoice";
    const shared = await this.adapter.sharePdf(
      uri,
      `${label} #${invoice.invoiceNo}`,
    );
    return { uri, fileName, shared };
  }

  async generateMeasurementPlanPdf(
    invoice: Invoice,
    unit?: DimensionUnit,
  ): Promise<GeneratedPdfResult> {
    const settings = await this.settingsRepo.get();
    const html = buildMeasurementPlanHtml(
      invoice,
      settings,
      unit ?? settings.dimensionUnit ?? "inch",
    );
    const fileName = `Measurement-Plan-${sanitizeFilePart(invoice.invoiceNo)}.pdf`;
    const uri = await this.adapter.createPdfFromHtml(html, fileName);
    return { uri, fileName };
  }

  async shareMeasurementPlanPdf(
    invoice: Invoice,
    unit?: DimensionUnit,
  ): Promise<SharedPdfResult> {
    const { uri, fileName } = await this.generateMeasurementPlanPdf(
      invoice,
      unit,
    );
    const shared = await this.adapter.sharePdf(
      uri,
      `Measurement Plan #${invoice.invoiceNo}`,
    );
    return { uri, fileName, shared };
  }

  async generateCutListPdf(
    title: string,
    cutList: ItemCutListResult,
    barPlans: SectionNestingSummary[],
    unit?: DimensionUnit,
  ): Promise<GeneratedPdfResult> {
    const settings = await this.settingsRepo.get();
    const html = buildCutListHtml(
      title,
      cutList,
      barPlans,
      settings,
      unit ?? settings.dimensionUnit ?? "inch",
    );
    const fileName = `Cut-List-${sanitizeFilePart(title || "QuickCalc")}.pdf`;
    const uri = await this.adapter.createPdfFromHtml(html, fileName);
    return { uri, fileName };
  }

  async shareCutListPdf(
    title: string,
    cutList: ItemCutListResult,
    barPlans: SectionNestingSummary[],
    unit?: DimensionUnit,
  ): Promise<SharedPdfResult> {
    const { uri, fileName } = await this.generateCutListPdf(
      title,
      cutList,
      barPlans,
      unit,
    );
    const shared = await this.adapter.sharePdf(uri, `Cut List - ${title}`);
    return { uri, fileName, shared };
  }

  async generatePurchasePlanPdf(
    title: string,
    plan: PurchasePlanPdfInput,
    unit?: DimensionUnit,
  ): Promise<GeneratedPdfResult> {
    const settings = await this.settingsRepo.get();
    const html = buildPurchasePlanHtml(
      title,
      plan,
      settings,
      unit ?? settings.dimensionUnit ?? "inch",
    );
    const fileName = `Purchase-Plan-${sanitizeFilePart(title || "Project")}.pdf`;
    const uri = await this.adapter.createPdfFromHtml(html, fileName);
    return { uri, fileName };
  }

  async sharePurchasePlanPdf(
    title: string,
    plan: PurchasePlanPdfInput,
    unit?: DimensionUnit,
  ): Promise<SharedPdfResult> {
    const { uri, fileName } = await this.generatePurchasePlanPdf(
      title,
      plan,
      unit,
    );
    const shared = await this.adapter.sharePdf(uri, `Purchase Plan - ${title}`);
    return { uri, fileName, shared };
  }
}
