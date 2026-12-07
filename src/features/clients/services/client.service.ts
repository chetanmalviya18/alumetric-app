import { getContainer } from "@/core/container";
import { CreateClient, GetAllClients } from "@/core/types";

const ClientService = {
  getAll: async (): Promise<{ success: boolean; data: GetAllClients[] }> => {
    const clients = await getContainer().clientService.getAll();
    return {
      success: true,
      data: clients.map((c) => ({
        id: c.id,
        full_name: c.fullName,
        phone_no: c.phoneNo ?? "",
      })),
    };
  },
  create: async (data: Omit<CreateClient, "id">) => {
    const created = await getContainer().clientService.create(data);
    return {
      success: true,
      data: {
        id: created.id,
        fullName: created.fullName,
        phoneNo: created.phoneNo ?? undefined,
        gstin: created.gstin ?? undefined,
      },
    };
  },
  delete: async (id: string | number) => {
    await getContainer().clientService.delete(String(id));
  },
};

export default ClientService;
