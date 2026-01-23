export interface CreateClient {
  id: string;
  fullName: string;
  phoneNo?: string;
  address?: string;
  // gstin?: string;
}

export interface GetAllClients {
  id: string;
  full_name: string;
  phone_no: string;
  address: string;
  // gstin:string
}

export interface InvoiceItem {
  id: string;
  name: string;
  length: string;
  width: string;
  rate: string;
  total?: string;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  clientId: string;
  status: "PAID" | "UNPAID";
  subtotal: number;
  grandTotal: number;
  createdAt: string;
  client?: GetAllClients;
  items?: InvoiceItem[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
