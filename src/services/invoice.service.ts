import api from "@/constants/api";
import { ApiResponse, Invoice } from "@/types";

const InvoiceService = {
  getAll: async () => {
    const res = await api.get<ApiResponse<Invoice[]>>("/invoices");
    return res.data;
  },

  create: async (data: { clientId: string; items: any[] }) => {
    const response = await api.post<ApiResponse<Invoice>>("/invoices", data);
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get<ApiResponse<Invoice>>(`/invoices/${id}`);
    return response.data;
  },
  updateStatus: async (id: number, status: "PAID" | "UNPAID") => {
    const response = await api.put<ApiResponse<any>>(`/invoices/${id}/status`, {
      status,
    });
    return response.data;
  },
};

export default InvoiceService;
