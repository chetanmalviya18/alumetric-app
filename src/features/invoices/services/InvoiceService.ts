import {
  calculateDocumentTotals,
  CreateInvoiceInput,
  DocumentType,
  IClientRepository,
  IInvoiceRepository,
  ISettingsRepository,
  Invoice,
  InvoiceStatus,
  NotFoundError,
  ValidationError,
  validateCreateInvoiceInput,
} from "@/core/domain";
import { ServiceDeps } from "@/features/clients/services/ClientService";

export class InvoiceService {
  private readonly now: () => string;

  constructor(
    private readonly invoiceRepo: IInvoiceRepository,
    private readonly clientRepo: IClientRepository,
    private readonly settingsRepo: ISettingsRepository,
    private readonly deps: ServiceDeps,
  ) {
    this.now = deps.now ?? (() => new Date().toISOString());
  }

  async getAll(): Promise<Invoice[]> {
    return this.invoiceRepo.findAll();
  }

  async getByDocType(docType: DocumentType): Promise<Invoice[]> {
    const all = await this.invoiceRepo.findAll();
    return all.filter((inv) => (inv.docType ?? "INVOICE") === docType);
  }

  async getByClientId(clientId: string): Promise<Invoice[]> {
    const all = await this.invoiceRepo.findAll();
    return all.filter((inv) => inv.clientId === clientId);
  }

  async getById(id: string): Promise<Invoice> {
    const invoice = await this.invoiceRepo.findById(id);
    if (!invoice) {
      throw new NotFoundError("Invoice not found.");
    }
    return invoice;
  }

  async create(input: CreateInvoiceInput): Promise<Invoice> {
    const validated = validateCreateInvoiceInput(input);

    const client = await this.clientRepo.findById(validated.clientId);
    if (!client || client.deletedAt !== null) {
      throw new NotFoundError("Selected client was not found.");
    }

    const settings = await this.settingsRepo.get();
    const docType: DocumentType = input.docType ?? "INVOICE";
    const gstMode = input.gstMode ?? "NONE";
    const gstRate = input.gstRate ?? 0;

    const docTotals = calculateDocumentTotals(
      validated.items.map((item) => ({
        ...item,
        billableSqft: item.totalSqft,
      })),
      {
        discount: validated.discount,
        advancePayment: validated.advancePayment,
        extraCharges: input.extraCharges,
        gstMode,
        gstRate,
      },
    );

    if (docTotals.balanceDue < 0) {
      throw new ValidationError(
        "Discount and advance payment cannot exceed total payable.",
        "discount",
      );
    }

    const prefix =
      docType === "QUOTE"
        ? settings.quotePrefix || "QT-"
        : settings.invoicePrefix;

    const itemsWithIds = docTotals.items.map((item) => ({
      ...item,
      id: this.deps.generateId(),
    }));

    return this.invoiceRepo.createWithItems({
      id: this.deps.generateId(),
      clientId: validated.clientId,
      clientAddress: validated.clientAddress,
      discount: docTotals.discount,
      advancePayment: docTotals.advancePayment,
      subtotal: docTotals.subtotal,
      grandTotal: docTotals.balanceDue,
      prefix,
      now: this.now(),
      items: itemsWithIds,
      docType,
      gstMode: docTotals.gstMode,
      gstRate: docTotals.gstRate,
      gstAmount: docTotals.gstAmount,
      extraCharges: docTotals.extraCharges,
      termsText: (input.termsText ?? settings.defaultTerms ?? "").trim(),
      convertedFromQuoteId: input.convertedFromQuoteId ?? null,
    });
  }

  async convertQuoteToInvoice(quoteId: string): Promise<Invoice> {
    const quote = await this.getById(quoteId);
    if ((quote.docType ?? "INVOICE") !== "QUOTE") {
      throw new ValidationError(
        "Only quotations can be converted into an invoice.",
        "docType",
      );
    }

    const items = quote.items ?? [];
    if (items.length === 0) {
      throw new ValidationError(
        "Quotation has no line items to convert.",
        "items",
      );
    }

    return this.create({
      clientId: quote.clientId,
      clientAddress: quote.clientAddress,
      items: items.map((item) => ({
        name: item.name,
        length: item.length,
        width: item.width,
        rate: item.rate,
        quantity: item.quantity,
        billableSqft: item.totalSqft,
        spec: item.spec ?? null,
      })),
      discount: quote.discount,
      advancePayment: quote.advancePayment,
      docType: "INVOICE",
      gstMode: quote.gstMode,
      gstRate: quote.gstRate,
      extraCharges: quote.extraCharges,
      termsText: quote.termsText,
      convertedFromQuoteId: quote.id,
    });
  }

  async updateStatus(id: string, status: InvoiceStatus): Promise<Invoice> {
    if (status !== "PAID" && status !== "UNPAID") {
      throw new ValidationError("Invalid invoice status.", "status");
    }
    return this.invoiceRepo.updateStatus(id, status, this.now());
  }
}
