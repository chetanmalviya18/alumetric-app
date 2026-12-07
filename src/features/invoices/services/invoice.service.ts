import { getContainer } from "@/core/container";
import { Invoice as DomainInvoice } from "@/core/domain";
import { ApiResponse, CreateInvoicePayload, Invoice } from "@/core/types";

const toLegacyInvoice = (inv: DomainInvoice): Invoice => ({
  id: inv.id,
  invoiceNo: inv.invoiceNo,
  clientAddress: inv.clientAddress,
  clientId: inv.clientId,
  discount: inv.discount,
  advance_payment: inv.advancePayment,
  status: inv.status,
  subtotal: inv.subtotal,
  grandTotal: inv.grandTotal,
  createdAt: inv.createdAt,
  client: inv.client
    ? {
        id: inv.client.id,
        full_name: inv.client.fullName,
        phone_no: inv.client.phoneNo ?? "",
      }
    : undefined,
  items: inv.items?.map((item) => ({
    id: item.id,
    name: item.name,
    length: String(item.length),
    width: String(item.width),
    rate: String(item.rate),
    quantity: String(item.quantity),
    total: String(item.total),
    total_sqft: String(item.totalSqft),
  })) as Invoice["items"],
});

const InvoiceService = {
  getAll: async (): Promise<ApiResponse<Invoice[]>> => {
    const invoices = await getContainer().invoiceService.getAll();
    return {
      success: true,
      data: invoices.map(toLegacyInvoice),
    };
  },

  create: async (
    data: CreateInvoicePayload,
  ): Promise<ApiResponse<Invoice>> => {
    const created = await getContainer().invoiceService.create({
      clientId: data.clientId,
      clientAddress: data.clientAddress,
      items: data.items,
      discount: data.discount,
      advancePayment: data.advance_payment,
    });
    return {
      success: true,
      data: toLegacyInvoice(created),
    };
  },

  getById: async (id: string): Promise<ApiResponse<Invoice>> => {
    const invoice = await getContainer().invoiceService.getById(id);
    return {
      success: true,
      data: toLegacyInvoice(invoice),
    };
  },

  updateStatus: async (
    id: string,
    status: "PAID" | "UNPAID",
  ): Promise<ApiResponse<Invoice>> => {
    const updated = await getContainer().invoiceService.updateStatus(
      id,
      status,
    );
    return {
      success: true,
      data: toLegacyInvoice(updated),
    };
  },

  getPdfUrl: (_id: string) => "",
};

export default InvoiceService;
