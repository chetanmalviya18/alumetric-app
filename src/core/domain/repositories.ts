import {
  BusinessSettings,
  CalculatedInvoiceItem,
  Client,
  DashboardAggregates,
  Invoice,
  InvoiceStatus,
} from "./types";

export interface PersistClientRecord {
  id: string;
  fullName: string;
  phoneNo: string | null;
  gstin: string | null;
  now: string;
}

export interface UpdateClientRecord {
  fullName?: string;
  phoneNo?: string | null;
  gstin?: string | null;
  now: string;
}

export interface PersistInvoiceRecord {
  id: string;
  clientId: string;
  clientAddress: string;
  discount: number;
  advancePayment: number;
  subtotal: number;
  grandTotal: number;
  prefix: string;
  now: string;
  items: Array<CalculatedInvoiceItem & { id: string }>;
}

/**
 * Persistence contract for client entities.
 */
export interface IClientRepository {
  findAllActive(): Promise<Client[]>;
  findById(id: string): Promise<Client | null>;
  findActiveByPhone(phoneNo: string, excludeId?: string): Promise<Client | null>;
  create(record: PersistClientRecord): Promise<Client>;
  update(id: string, record: UpdateClientRecord): Promise<Client>;
  softDelete(id: string, now: string): Promise<void>;
}

/**
 * Persistence contract for invoices and dashboard aggregates.
 */
export interface IInvoiceRepository {
  findAll(): Promise<Invoice[]>;
  findById(id: string): Promise<Invoice | null>;
  createWithItems(record: PersistInvoiceRecord): Promise<Invoice>;
  updateStatus(id: string, status: InvoiceStatus, now: string): Promise<Invoice>;
  getDashboardAggregates(): Promise<DashboardAggregates>;
}

/**
 * Persistence contract for singleton business settings.
 */
export interface ISettingsRepository {
  get(): Promise<BusinessSettings>;
  save(settings: BusinessSettings, now: string): Promise<BusinessSettings>;
}
