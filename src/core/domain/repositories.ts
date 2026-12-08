import { DocumentType, ExtraChargeLine, GstMode } from "./quotationMath";
import {
  BusinessSettings,
  CalculatedInvoiceItem,
  Client,
  ClientPayment,
  CreateShopStockInput,
  DashboardAggregates,
  Invoice,
  InvoiceStatus,
  PaymentMethod,
  QuickCalculation,
  ShopCatalogItem,
  ShopCatalogKind,
  ShopStockPiece,
  UpdateShopStockInput,
  UpsertShopCatalogInput,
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
  items: (CalculatedInvoiceItem & { id: string })[];
  docType?: DocumentType;
  gstMode?: GstMode;
  gstRate?: number;
  gstAmount?: number;
  extraCharges?: ExtraChargeLine[];
  termsText?: string;
  convertedFromQuoteId?: string | null;
}

export interface PersistPaymentRecord {
  id: string;
  clientId: string;
  invoiceId: string | null;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  note: string;
  now: string;
}

export interface PersistQuickCalcRecord {
  id: string;
  title: string;
  typologySlug: string;
  widthInches: number;
  heightInches: number;
  quantity: number;
  configJson: string;
  now: string;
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
 * Persistence contract for invoices, quotations, and dashboard aggregates.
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

/**
 * Persistence contract for client payment ledger entries.
 */
export interface IPaymentRepository {
  findByClientId(clientId: string): Promise<ClientPayment[]>;
  findByInvoiceId(invoiceId: string): Promise<ClientPayment[]>;
  findAll(): Promise<ClientPayment[]>;
  create(record: PersistPaymentRecord): Promise<ClientPayment>;
  delete(id: string): Promise<void>;
}

/**
 * Persistence contract for shop stock bars and reusable offcuts.
 */
export interface IShopStockRepository {
  findAll(): Promise<ShopStockPiece[]>;
  findById(id: string): Promise<ShopStockPiece | null>;
  create(
    id: string,
    input: CreateShopStockInput,
    now: string,
  ): Promise<ShopStockPiece>;
  update(
    id: string,
    input: UpdateShopStockInput,
    now: string,
  ): Promise<ShopStockPiece>;
  delete(id: string): Promise<void>;
}

/**
 * Persistence contract for custom shop catalog companies, colors, categories, and inset presets.
 */
export interface ICatalogRepository {
  findByKind(kind: ShopCatalogKind): Promise<ShopCatalogItem[]>;
  findAll(): Promise<ShopCatalogItem[]>;
  upsert(
    id: string,
    input: UpsertShopCatalogInput,
    now: string,
  ): Promise<ShopCatalogItem>;
  delete(id: string): Promise<void>;
}

/**
 * Persistence contract for saved standalone Quick Calculator snapshots.
 */
export interface IQuickCalcRepository {
  findAll(): Promise<QuickCalculation[]>;
  save(record: PersistQuickCalcRecord): Promise<QuickCalculation>;
  delete(id: string): Promise<void>;
}
