import { getContainer } from "@/core/container";

const DashBoardService = {
  getStats: async () => getContainer().dashboardService.getStats(),
};

export default DashBoardService;
