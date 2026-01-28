import api from "@/constants/api";
import { API_BASE_URL } from "@/constants/config";
import { ApiResponse, Invoice } from "@/types";

const InvoiceService = {
  getAll: async () => {
    const res = await api.get<ApiResponse<Invoice[]>>("/invoices");
    return res.data;
  },

  create: async (data: {
    clientId: string;
    clientAddress: string;
    items: any[];
  }) => {
    const response = await api.post<ApiResponse<Invoice>>("/invoices", data);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<ApiResponse<Invoice>>(`/invoices/${id}`);
    return response.data;
  },
  updateStatus: async (id: string, status: "PAID" | "UNPAID") => {
    const response = await api.patch<ApiResponse<any>>(
      `/invoices/${id}/status`,
      {
        status,
      },
    );
    return response.data;
  },

  getPdfUrl: (id: string) => `${API_BASE_URL}/pdf/${id}`,
};

export default InvoiceService;
