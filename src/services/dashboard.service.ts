import InvoiceService from "./invoice.service";

const DashBoardService = {
  getStats: async () => {
    try {
      const { data: invoices } = await InvoiceService.getAll();

      let totalReceivable = 0;
      let paidTotal = 0;
      let unpaidTotal = 0;
      let paidCount = 0;
      let unpaidCount = 0;

      invoices.forEach((inv) => {
        const amount = Number(inv.grandTotal) || 0;

        if (inv.status === "PAID") {
          paidTotal += amount;
          paidCount++;
        } else {
          unpaidTotal += amount;
          unpaidCount++;
          totalReceivable += amount;
        }
      });

      // Calculate percentage for the progress bar
      const totalVolume = paidTotal + unpaidTotal;
      const percentPaid =
        totalVolume === 0 ? 0 : (paidTotal / totalVolume) * 100;

      return {
        totalVolume, //Total Business Done
        totalReceivable, //Money Pending
        paidTotal,
        unpaidTotal,
        paidCount,
        unpaidCount,
        percentPaid: `${Math.round(percentPaid)}%`,
      };
    } catch (error) {
      console.error("Dashboard Stats Error:", error);
      throw error;
    }
  },
};

export default DashBoardService;
