import { ApiResponse, Client } from "@/types";
import api from "../constants/api";

const ClientService = {
  getAll: async () => {
    const res = await api.get<ApiResponse<Client[]>>("clients");
    return res.data;
  },
  create: async (data: Omit<Client, "id">) => {
    const response = await api.post<ApiResponse<Client>>("/clients", data);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/clients/${id}`);
  },
};

export default ClientService;
