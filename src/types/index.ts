export interface Client {
  id: string;
  full_name: string;
  phone_no?: string;
  address?: string;
  gstin: string;
}

export interface InvoiceItem {
  name: string;
  length: number;
  width: number;
  rate: number;
  total?: number;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  clientId: string;
  status: "PAID" | "UNPAID";
  subtotal: number;
  grandTotal: number;
  createdAt: string;
  client?: Client;
  items?: InvoiceItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
