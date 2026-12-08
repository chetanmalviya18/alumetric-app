import {
  Client,
  ClientPayment,
  CreatePaymentInput,
  IClientRepository,
  IInvoiceRepository,
  Invoice,
  IPaymentRepository,
  NotFoundError,
  round2,
  ValidationError,
} from "@/core/domain";
import { ServiceDeps } from "./ClientService";

export interface ClientLedgerSummary {
  client: Client;
  invoices: Invoice[];
  quotes: Invoice[];
  payments: ClientPayment[];
  totalBilled: number;
  totalAdvanceOnInvoices: number;
  totalRecordedPayments: number;
  totalPaid: number;
  balanceDue: number;
}

export class PaymentLedgerService {
  private readonly now: () => string;

  constructor(
    private readonly paymentRepo: IPaymentRepository,
    private readonly clientRepo: IClientRepository,
    private readonly invoiceRepo: IInvoiceRepository,
    private readonly deps: ServiceDeps,
  ) {
    this.now = deps.now ?? (() => new Date().toISOString());
  }

  async getClientLedger(clientId: string): Promise<ClientLedgerSummary> {
    const client = await this.clientRepo.findById(clientId);
    if (!client || client.deletedAt !== null) {
      throw new NotFoundError("Client not found.");
    }

    const [allDocs, payments] = await Promise.all([
      this.invoiceRepo.findAll(),
      this.paymentRepo.findByClientId(clientId),
    ]);

    const clientDocs = allDocs.filter((doc) => doc.clientId === clientId);
    const invoices = clientDocs.filter(
      (doc) => (doc.docType ?? "INVOICE") === "INVOICE",
    );
    const quotes = clientDocs.filter((doc) => doc.docType === "QUOTE");

    // Invoice.grandTotal already reflects subtotal + extras + gst - discount - advancePayment
    const totalRemainingOnInvoices = round2(
      invoices.reduce((sum, inv) => sum + Number(inv.grandTotal || 0), 0),
    );
    const totalAdvanceOnInvoices = round2(
      invoices.reduce((sum, inv) => sum + Number(inv.advancePayment || 0), 0),
    );
    const totalBilled = round2(
      totalRemainingOnInvoices + totalAdvanceOnInvoices,
    );
    const totalRecordedPayments = round2(
      payments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
    );
    const totalPaid = round2(totalAdvanceOnInvoices + totalRecordedPayments);
    const balanceDue = round2(Math.max(0, totalBilled - totalPaid));

    return {
      client,
      invoices,
      quotes,
      payments,
      totalBilled,
      totalAdvanceOnInvoices,
      totalRecordedPayments,
      totalPaid,
      balanceDue,
    };
  }

  async recordPayment(input: CreatePaymentInput): Promise<ClientPayment> {
    const client = await this.clientRepo.findById(input.clientId);
    if (!client || client.deletedAt !== null) {
      throw new NotFoundError("Client not found.");
    }

    if (!Number.isFinite(input.amount) || input.amount <= 0) {
      throw new ValidationError(
        "Payment amount must be greater than zero.",
        "amount",
      );
    }

    let linkedInvoice: Invoice | null = null;
    if (input.invoiceId) {
      linkedInvoice = await this.invoiceRepo.findById(input.invoiceId);
      if (!linkedInvoice || linkedInvoice.clientId !== input.clientId) {
        throw new NotFoundError("Linked invoice not found for this client.");
      }
    }

    const timestamp = this.now();
    const payment = await this.paymentRepo.create({
      id: this.deps.generateId(),
      clientId: input.clientId,
      invoiceId: input.invoiceId ?? null,
      amount: round2(input.amount),
      paymentDate: input.paymentDate ?? timestamp,
      method: input.method ?? "CASH",
      note: (input.note ?? "").trim(),
      now: timestamp,
    });

    // If payment settles a linked invoice completely, mark it PAID
    if (linkedInvoice && linkedInvoice.status === "UNPAID") {
      const invoicePayments = await this.paymentRepo.findByInvoiceId(
        linkedInvoice.id,
      );
      const settledAmount = round2(
        invoicePayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
      );
      if (settledAmount >= Number(linkedInvoice.grandTotal || 0)) {
        await this.invoiceRepo.updateStatus(
          linkedInvoice.id,
          "PAID",
          timestamp,
        );
      }
    }

    return payment;
  }

  async deletePayment(id: string): Promise<void> {
    return this.paymentRepo.delete(id);
  }
}
