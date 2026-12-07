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
}

export interface InvoiceItemInput {
  name: string;
  length: number;
  width: number;
  rate: number;
  quantity: number;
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
  status: InvoiceStatus;
  clientAddress: string;
  discount: number;
  advancePayment: number;
  subtotal: number;
  grandTotal: number;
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
