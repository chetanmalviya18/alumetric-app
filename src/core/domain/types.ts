import { DimensionUnit } from "./dimensionUnit";
import { DocumentType, ExtraChargeLine, GstMode } from "./quotationMath";

export type InvoiceStatus = "PAID" | "UNPAID";

export interface Client {
  id: string;
  fullName: string;
  phoneNo: string | null;
  gstin: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateClientInput {
  fullName: string;
  phoneNo?: string | null;
  gstin?: string | null;
}

export interface UpdateClientInput {
  fullName?: string;
  phoneNo?: string | null;
  gstin?: string | null;
}

export type GasketType = "EPDM" | "Nylon" | "None";

export interface ItemHardwareSpec {
  bearing: string;
  lock: string;
  woolPile: boolean;
  screwCount: number;
  gasket: GasketType;
}

export interface InvoiceItemSpecification {
  itemType: string;
  category: string;
  color: string;
  pipeDetail: string;
  hardware: ItemHardwareSpec;
  floorLocation: string;
  roomLocation: string;
  typologySlug?: string;
  glassType?: string;
  includeGrill?: boolean;
}

export interface InvoiceItemInput {
  name: string;
  length: number;
  width: number;
  rate: number;
  quantity: number;
  billableSqft?: number;
  spec?: InvoiceItemSpecification | null;
}

export interface CalculatedInvoiceItem extends InvoiceItemInput {
  totalSqft: number;
  total: number;
}

export interface InvoiceItem extends CalculatedInvoiceItem {
  id: string;
  invoiceId: string;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  docType?: DocumentType;
  status: InvoiceStatus;
  clientAddress: string;
  discount: number;
  advancePayment: number;
  subtotal: number;
  grandTotal: number;
  gstMode?: GstMode;
  gstRate?: number;
  gstAmount?: number;
  extraCharges?: ExtraChargeLine[];
  termsText?: string;
  convertedFromQuoteId?: string | null;
  clientId: string;
  createdAt: string;
  updatedAt: string;
  client?: Client;
  items?: InvoiceItem[];
}

export interface CreateInvoiceInput {
  clientId: string;
  clientAddress: string;
  items: InvoiceItemInput[];
  discount?: number;
  advancePayment?: number;
  docType?: DocumentType;
  gstMode?: GstMode;
  gstRate?: number;
  extraCharges?: ExtraChargeLine[];
  termsText?: string;
  convertedFromQuoteId?: string | null;
}

export interface CustomShopPresets {
  itemTypes?: string[];
  colors?: string[];
  glassTypes?: string[];
  pipeDetails?: string[];
  defaultHardware?: Partial<ItemHardwareSpec>;
}

export interface BusinessSettings {
  businessName: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  invoicePrefix: string;
  currency: "INR";
  bankDetails: string;
  darkMode: boolean;
  dimensionUnit?: DimensionUnit;
  squareUpStepInches?: number;
  minBillableSqft?: number;
  defaultStockLengthFt?: number;
  sawKerfMm?: number;
  gstMode?: GstMode;
  gstRate?: number;
  quotePrefix?: string;
  defaultTerms?: string;
  appLockEnabled?: boolean;
  defaultRatePerSqft?: number;
  defaultRatesByType?: Record<string, number>;
  customPresets?: CustomShopPresets;
}

export interface DashboardStats {
  totalVolume: number;
  totalReceivable: number;
  paidTotal: number;
  unpaidTotal: number;
  paidCount: number;
  unpaidCount: number;
  percentPaid: string;
}

export interface DashboardAggregates {
  paidTotal: number;
  unpaidTotal: number;
  paidCount: number;
  unpaidCount: number;
}

// ---------------- Offline Fabrication Suite Entities ----------------

export type PaymentMethod = "CASH" | "UPI" | "BANK" | "CHEQUE" | "OTHER";

export interface ClientPayment {
  id: string;
  clientId: string;
  invoiceId: string | null;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  note: string;
  createdAt: string;
}

export interface CreatePaymentInput {
  clientId: string;
  invoiceId?: string | null;
  amount: number;
  paymentDate?: string;
  method?: PaymentMethod;
  note?: string;
}

export interface ShopStockPiece {
  id: string;
  sectionName: string;
  companyName: string;
  finishColor: string;
  lengthInches: number;
  quantity: number;
  isOffcut: boolean;
  sourceNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShopStockInput {
  sectionName: string;
  companyName?: string;
  finishColor?: string;
  lengthInches: number;
  quantity?: number;
  isOffcut?: boolean;
  sourceNote?: string;
}

export interface UpdateShopStockInput {
  sectionName?: string;
  companyName?: string;
  finishColor?: string;
  lengthInches?: number;
  quantity?: number;
  isOffcut?: boolean;
  sourceNote?: string;
}

export type ShopCatalogKind = "COMPANY" | "COLOR" | "CATEGORY" | "INSET";

export interface ShopCatalogItem {
  id: string;
  kind: ShopCatalogKind;
  slug: string;
  name: string;
  parentSlug: string | null;
  configJson: string;
  isCustom: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertShopCatalogInput {
  id?: string;
  kind: ShopCatalogKind;
  slug: string;
  name: string;
  parentSlug?: string | null;
  configJson?: string;
  isCustom?: boolean;
}

export interface QuickCalculation {
  id: string;
  title: string;
  typologySlug: string;
  widthInches: number;
  heightInches: number;
  quantity: number;
  configJson: string;
  createdAt: string;
}

export interface SaveQuickCalculationInput {
  title: string;
  typologySlug: string;
  widthInches: number;
  heightInches: number;
  quantity: number;
  configJson?: string;
}
