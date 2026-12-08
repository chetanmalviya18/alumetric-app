import {
  IInvoiceRepository,
  IPaymentRepository,
  round2,
} from "@/core/domain";

export interface MonthlyRevenuePoint {
  monthKey: string; // YYYY-MM
  invoicedTotal: number;
  paidTotal: number;
  invoiceCount: number;
}

export interface ProductBreakdownPoint {
  category: string;
  count: number;
  totalAmount: number;
}

export interface OfflineBusinessReport {
  invoiceCount: number;
  quoteCount: number;
  totalInvoicedVolume: number;
  totalQuotedVolume: number;
  paidInvoiceTotal: number;
  pendingInvoiceTotal: number;
  recordedPaymentsTotal: number;
  monthlyRevenue: MonthlyRevenuePoint[];
  topCategories: ProductBreakdownPoint[];
}

export class ReportsService {
  constructor(
    private readonly invoiceRepo: IInvoiceRepository,
    private readonly paymentRepo: IPaymentRepository,
  ) {}

  async getOfflineReport(
    options: { fromIso?: string; toIso?: string } = {},
  ): Promise<OfflineBusinessReport> {
    const [allDocs, allPayments] = await Promise.all([
      this.invoiceRepo.findAll(),
      this.paymentRepo.findAll(),
    ]);

    const inRange = (iso: string): boolean => {
      if (options.fromIso && iso < options.fromIso) return false;
      if (options.toIso && iso > options.toIso) return false;
      return true;
    };

    const filteredDocs = allDocs.filter((doc) => inRange(doc.createdAt));
    const invoices = filteredDocs.filter(
      (doc) => (doc.docType ?? "INVOICE") === "INVOICE",
    );
    const quotes = filteredDocs.filter((doc) => doc.docType === "QUOTE");
    const filteredPayments = allPayments.filter((p) =>
      inRange(p.paymentDate),
    );

    let totalInvoicedVolume = 0;
    let paidInvoiceTotal = 0;
    let pendingInvoiceTotal = 0;
    const monthMap = new Map<string, MonthlyRevenuePoint>();

    for (const inv of invoices) {
      const amt = Number(inv.grandTotal || 0);
      totalInvoicedVolume = round2(totalInvoicedVolume + amt);
      if (inv.status === "PAID") {
        paidInvoiceTotal = round2(paidInvoiceTotal + amt);
      } else {
        pendingInvoiceTotal = round2(pendingInvoiceTotal + amt);
      }

      const monthKey = (inv.createdAt || "").slice(0, 7) || "Unknown";
      const entry = monthMap.get(monthKey) ?? {
        monthKey,
        invoicedTotal: 0,
        paidTotal: 0,
        invoiceCount: 0,
      };
      entry.invoicedTotal = round2(entry.invoicedTotal + amt);
      if (inv.status === "PAID") {
        entry.paidTotal = round2(entry.paidTotal + amt);
      }
      entry.invoiceCount += 1;
      monthMap.set(monthKey, entry);
    }

    const totalQuotedVolume = round2(
      quotes.reduce((sum, q) => sum + Number(q.grandTotal || 0), 0),
    );
    const recordedPaymentsTotal = round2(
      filteredPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0),
    );

    // Load itemized breakdown for top categories when items exist
    const categoryMap = new Map<string, ProductBreakdownPoint>();
    const detailed = await Promise.all(
      invoices.slice(0, 100).map((inv) => this.invoiceRepo.findById(inv.id)),
    );
    for (const full of detailed) {
      for (const item of full?.items ?? []) {
        const cat =
          item.spec?.itemType || item.name.split("(")[0].trim() || "Custom";
        const current = categoryMap.get(cat) ?? {
          category: cat,
          count: 0,
          totalAmount: 0,
        };
        current.count += Number(item.quantity || 1);
        current.totalAmount = round2(
          current.totalAmount + Number(item.total || 0),
        );
        categoryMap.set(cat, current);
      }
    }

    const monthlyRevenue = Array.from(monthMap.values()).sort((a, b) =>
      a.monthKey.localeCompare(b.monthKey),
    );
    const topCategories = Array.from(categoryMap.values()).sort(
      (a, b) => b.totalAmount - a.totalAmount,
    );

    return {
      invoiceCount: invoices.length,
      quoteCount: quotes.length,
      totalInvoicedVolume,
      totalQuotedVolume,
      paidInvoiceTotal,
      pendingInvoiceTotal,
      recordedPaymentsTotal,
      monthlyRevenue,
      topCategories,
    };
  }
}
