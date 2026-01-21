import { ApiResponse, CreateClient, GetAllClients } from "@/types";
import api from "../constants/api";

const ClientService = {
  getAll: async () => {
    const res = await api.get<ApiResponse<GetAllClients[]>>("clients");
    return res.data;
  },
  create: async (data: Omit<CreateClient, "id">) => {
    const response = await api.post<ApiResponse<CreateClient>>(
      "/clients",
      data,
    );
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/clients/${id}`);
  },
};

export default ClientService;
