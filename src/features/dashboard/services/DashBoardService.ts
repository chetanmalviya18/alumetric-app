import { DashboardStats, IInvoiceRepository, round2 } from "@/core/domain";

export class DashBoardService {
  constructor(private readonly invoiceRepo: IInvoiceRepository) {}

  async getStats(): Promise<DashboardStats> {
    const agg = await this.invoiceRepo.getDashboardAggregates();

    const paidTotal = round2(agg.paidTotal);
    const unpaidTotal = round2(agg.unpaidTotal);
    const totalVolume = round2(paidTotal + unpaidTotal);
    const percentPaidNumber =
      totalVolume === 0 ? 0 : Math.round((paidTotal / totalVolume) * 100);

    return {
      totalVolume,
      totalReceivable: unpaidTotal,
      paidTotal,
      unpaidTotal,
      paidCount: agg.paidCount,
      unpaidCount: agg.unpaidCount,
      percentPaid: `${percentPaidNumber}%`,
    };
  }
}
