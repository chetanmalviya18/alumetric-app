import {
  CreateInvoiceInput,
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
    const itemsWithIds = validated.items.map((item) => ({
      ...item,
      id: this.deps.generateId(),
    }));

    return this.invoiceRepo.createWithItems({
      id: this.deps.generateId(),
      clientId: validated.clientId,
      clientAddress: validated.clientAddress,
      discount: validated.discount,
      advancePayment: validated.advancePayment,
      subtotal: validated.subtotal,
      grandTotal: validated.grandTotal,
      prefix: settings.invoicePrefix,
      now: this.now(),
      items: itemsWithIds,
    });
  }

  async updateStatus(id: string, status: InvoiceStatus): Promise<Invoice> {
    if (status !== "PAID" && status !== "UNPAID") {
      throw new ValidationError("Invalid invoice status.", "status");
    }
    return this.invoiceRepo.updateStatus(id, status, this.now());
  }
}
