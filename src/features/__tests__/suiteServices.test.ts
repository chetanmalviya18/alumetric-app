import {
  AluMetricBackupBundle,
  BackupDataSnapshot,
  BusinessSettings,
  Client,
  ClientPayment,
  CreateShopStockInput,
  DashboardAggregates,
  ICatalogRepository,
  IClientRepository,
  IInvoiceRepository,
  IPaymentRepository,
  IQuickCalcRepository,
  ISettingsRepository,
  IShopStockRepository,
  Invoice,
  InvoiceStatus,
  NotFoundError,
  PersistClientRecord,
  PersistInvoiceRecord,
  PersistPaymentRecord,
  PersistQuickCalcRecord,
  QuickCalculation,
  ShopCatalogItem,
  ShopCatalogKind,
  ShopStockPiece,
  UpdateClientRecord,
  UpdateShopStockInput,
  UpsertShopCatalogInput,
} from "@/core/domain";
import { QuickCalculatorService } from "@/features/calculator/services/QuickCalculatorService";
import { ClientService } from "@/features/clients/services/ClientService";
import { PaymentLedgerService } from "@/features/clients/services/PaymentLedgerService";
import { InvoiceService } from "@/features/invoices/services/InvoiceService";
import { CatalogService } from "@/features/materials/services/CatalogService";
import { MaterialPlanService } from "@/features/materials/services/MaterialPlanService";
import { ShopStockService } from "@/features/materials/services/ShopStockService";
import { ReportsService } from "@/features/reports/services/ReportsService";
import { BackupService, IBackupGateway } from "@/features/settings/services/BackupService";
import { beforeEach, describe, expect, it } from "vitest";

class MemClientRepo implements IClientRepository {
  rows: Client[] = [];
  async findAllActive() { return this.rows.filter((r) => r.deletedAt === null); }
  async findById(id: string) { return this.rows.find((r) => r.id === id) ?? null; }
  async findActiveByPhone(phone: string, excludeId?: string) {
    return this.rows.find((r) => r.deletedAt === null && r.phoneNo === phone && r.id !== excludeId) ?? null;
  }
  async create(r: PersistClientRecord): Promise<Client> {
    const c: Client = { id: r.id, fullName: r.fullName, phoneNo: r.phoneNo, gstin: r.gstin, createdAt: r.now, updatedAt: r.now, deletedAt: null };
    this.rows.push(c);
    return c;
  }
  async update(id: string, r: UpdateClientRecord): Promise<Client> {
    const c = this.rows.find((x) => x.id === id)!;
    Object.assign(c, r, { updatedAt: r.now });
    return c;
  }
  async softDelete(id: string, now: string) {
    const c = this.rows.find((x) => x.id === id)!;
    c.deletedAt = now;
  }
}

class MemSettingsRepo implements ISettingsRepository {
  settings: BusinessSettings = {
    businessName: "AluMetric Works",
    address: "Rani",
    phone: "",
    email: "",
    gstin: "",
    invoicePrefix: "INV-",
    quotePrefix: "QT-",
    currency: "INR",
    bankDetails: "",
    darkMode: false,
    defaultStockLengthFt: 16,
    sawKerfMm: 4,
    gstMode: "NONE",
    gstRate: 18,
  };
  async get() { return { ...this.settings }; }
  async save(s: BusinessSettings) { this.settings = { ...s }; return { ...this.settings }; }
}

class MemInvoiceRepo implements IInvoiceRepository {
  rows: Invoice[] = [];
  seq = new Map<string, number>();
  constructor(private readonly clientRepo: MemClientRepo) {}
  async findAll() {
    return Promise.all(this.rows.map(async (r) => ({ ...r, client: (await this.clientRepo.findById(r.clientId)) ?? undefined })));
  }
  async findById(id: string) {
    const r = this.rows.find((x) => x.id === id);
    if (!r) return null;
    return { ...r, client: (await this.clientRepo.findById(r.clientId)) ?? undefined };
  }
  async createWithItems(r: PersistInvoiceRecord): Promise<Invoice> {
    const n = (this.seq.get(r.prefix) ?? 0) + 1;
    this.seq.set(r.prefix, n);
    const inv: Invoice = {
      id: r.id,
      invoiceNo: `${r.prefix}${String(n).padStart(4, "0")}`,
      docType: r.docType ?? "INVOICE",
      status: "UNPAID",
      clientAddress: r.clientAddress,
      discount: r.discount,
      advancePayment: r.advancePayment,
      subtotal: r.subtotal,
      grandTotal: r.grandTotal,
      gstMode: r.gstMode,
      gstRate: r.gstRate,
      gstAmount: r.gstAmount,
      extraCharges: r.extraCharges,
      termsText: r.termsText,
      convertedFromQuoteId: r.convertedFromQuoteId ?? null,
      clientId: r.clientId,
      createdAt: r.now,
      updatedAt: r.now,
      items: r.items.map((it) => ({ ...it, invoiceId: r.id })),
    };
    this.rows.push(inv);
    return (await this.findById(inv.id))!;
  }
  async updateStatus(id: string, status: InvoiceStatus, now: string) {
    const inv = this.rows.find((x) => x.id === id);
    if (!inv) throw new NotFoundError("Invoice not found.");
    inv.status = status;
    inv.updatedAt = now;
    return (await this.findById(id))!;
  }
  async getDashboardAggregates(): Promise<DashboardAggregates> {
    return { paidTotal: 0, unpaidTotal: 0, paidCount: 0, unpaidCount: 0 };
  }
}

class MemStockRepo implements IShopStockRepository {
  rows: ShopStockPiece[] = [];
  async findAll() { return [...this.rows]; }
  async findById(id: string) { return this.rows.find((r) => r.id === id) ?? null; }
  async create(id: string, input: CreateShopStockInput, now: string): Promise<ShopStockPiece> {
    const row: ShopStockPiece = {
      id,
      sectionName: input.sectionName,
      companyName: input.companyName ?? "Standard",
      finishColor: input.finishColor ?? "Anodized",
      lengthInches: input.lengthInches,
      quantity: input.quantity ?? 1,
      isOffcut: Boolean(input.isOffcut),
      sourceNote: input.sourceNote ?? "",
      createdAt: now,
      updatedAt: now,
    };
    this.rows.push(row);
    return row;
  }
  async update(id: string, input: UpdateShopStockInput, now: string): Promise<ShopStockPiece> {
    const row = this.rows.find((r) => r.id === id);
    if (!row) throw new NotFoundError("Not found");
    Object.assign(row, input, { updatedAt: now });
    return { ...row };
  }
  async delete(id: string) {
    this.rows = this.rows.filter((r) => r.id !== id);
  }
}

class MemCatalogRepo implements ICatalogRepository {
  rows: ShopCatalogItem[] = [];
  async findByKind(kind: ShopCatalogKind) { return this.rows.filter((r) => r.kind === kind); }
  async findAll() { return [...this.rows]; }
  async upsert(id: string, input: UpsertShopCatalogInput, now: string): Promise<ShopCatalogItem> {
    const existing = this.rows.find((r) => r.kind === input.kind && r.slug === input.slug);
    if (existing) {
      existing.name = input.name;
      existing.configJson = input.configJson ?? "{}";
      existing.updatedAt = now;
      return { ...existing };
    }
    const item: ShopCatalogItem = {
      id: input.id ?? id,
      kind: input.kind,
      slug: input.slug,
      name: input.name,
      parentSlug: input.parentSlug ?? null,
      configJson: input.configJson ?? "{}",
      isCustom: input.isCustom ?? true,
      createdAt: now,
      updatedAt: now,
    };
    this.rows.push(item);
    return item;
  }
  async delete(id: string) { this.rows = this.rows.filter((r) => r.id !== id); }
}

class MemPaymentRepo implements IPaymentRepository {
  rows: ClientPayment[] = [];
  async findByClientId(clientId: string) { return this.rows.filter((r) => r.clientId === clientId); }
  async findByInvoiceId(invoiceId: string) { return this.rows.filter((r) => r.invoiceId === invoiceId); }
  async findAll() { return [...this.rows]; }
  async create(r: PersistPaymentRecord): Promise<ClientPayment> {
    const p: ClientPayment = {
      id: r.id, clientId: r.clientId, invoiceId: r.invoiceId, amount: r.amount,
      paymentDate: r.paymentDate, method: r.method, note: r.note, createdAt: r.now,
    };
    this.rows.push(p);
    return p;
  }
  async delete(id: string) { this.rows = this.rows.filter((r) => r.id !== id); }
}

class MemQuickCalcRepo implements IQuickCalcRepository {
  rows: QuickCalculation[] = [];
  async findAll() { return [...this.rows]; }
  async save(r: PersistQuickCalcRecord): Promise<QuickCalculation> {
    const q: QuickCalculation = {
      id: r.id, title: r.title, typologySlug: r.typologySlug,
      widthInches: r.widthInches, heightInches: r.heightInches,
      quantity: r.quantity, configJson: r.configJson, createdAt: r.now,
    };
    this.rows.push(q);
    return q;
  }
  async delete(id: string) { this.rows = this.rows.filter((r) => r.id !== id); }
}

describe("Offline Fabrication Suite Services", () => {
  let seq = 0;
  const generateId = () => `id-${++seq}`;
  const now = () => "2026-12-07T15:00:00.000Z";

  let clientRepo: MemClientRepo;
  let settingsRepo: MemSettingsRepo;
  let invoiceRepo: MemInvoiceRepo;
  let stockRepo: MemStockRepo;
  let catalogRepo: MemCatalogRepo;
  let paymentRepo: MemPaymentRepo;
  let quickCalcRepo: MemQuickCalcRepo;

  let clientService: ClientService;
  let invoiceService: InvoiceService;
  let shopStockService: ShopStockService;
  let catalogService: CatalogService;
  let materialPlanService: MaterialPlanService;
  let quickCalculatorService: QuickCalculatorService;
  let paymentLedgerService: PaymentLedgerService;
  let reportsService: ReportsService;

  beforeEach(() => {
    seq = 0;
    clientRepo = new MemClientRepo();
    settingsRepo = new MemSettingsRepo();
    invoiceRepo = new MemInvoiceRepo(clientRepo);
    stockRepo = new MemStockRepo();
    catalogRepo = new MemCatalogRepo();
    paymentRepo = new MemPaymentRepo();
    quickCalcRepo = new MemQuickCalcRepo();

    clientService = new ClientService(clientRepo, { generateId, now });
    invoiceService = new InvoiceService(invoiceRepo, clientRepo, settingsRepo, { generateId, now });
    shopStockService = new ShopStockService(stockRepo, { generateId, now });
    catalogService = new CatalogService(catalogRepo, { generateId, now });
    materialPlanService = new MaterialPlanService(invoiceRepo, stockRepo, settingsRepo, catalogService);
    quickCalculatorService = new QuickCalculatorService(quickCalcRepo, settingsRepo, catalogService, { generateId, now });
    paymentLedgerService = new PaymentLedgerService(paymentRepo, clientRepo, invoiceRepo, { generateId, now });
    reportsService = new ReportsService(invoiceRepo, paymentRepo);
  });

  it("creates quotations with QT- prefix, GST, extras, and converts quote to invoice", async () => {
    const client = await clientService.create({ fullName: "Suresh Jain" });
    const quote = await invoiceService.create({
      clientId: client.id,
      clientAddress: "Pali",
      docType: "QUOTE",
      gstMode: "CGST_SGST",
      gstRate: 18,
      extraCharges: [{ id: "e1", label: "Fitting", amount: 500 }],
      items: [{ name: "Sliding window (27mm Domal Sliding)", length: 5, width: 4, rate: 500, quantity: 1 }],
    });

    expect(quote.docType).toBe("QUOTE");
    expect(quote.invoiceNo).toBe("QT-0001");
    expect(quote.gstAmount).toBe(1890); // (10000 + 500) * 18%
    expect(quote.grandTotal).toBe(12390);

    const converted = await invoiceService.convertQuoteToInvoice(quote.id);
    expect(converted.docType).toBe("INVOICE");
    expect(converted.invoiceNo).toBe("INV-0001");
    expect(converted.convertedFromQuoteId).toBe(quote.id);
    expect(converted.grandTotal).toBe(12390);
  });

  it("preserves billableSqft for inch dimensions across quote creation and quote-to-invoice conversion", async () => {
    const client = await clientService.create({ fullName: "Inch Fidelity Client" });
    // 48" x 36" = 12.00 sq.ft, quantity 2 -> 24.00 sq.ft @ 300 = 7200 subtotal + 18% CGST/SGST (1296) = 8496
    const quote = await invoiceService.create({
      clientId: client.id,
      clientAddress: "Rani",
      docType: "QUOTE",
      gstMode: "CGST_SGST",
      gstRate: 18,
      items: [
        {
          name: "Sliding window (18mm)",
          length: 48,
          width: 36,
          rate: 300,
          quantity: 2,
          billableSqft: 12,
        },
      ],
    });

    expect(quote.items![0].totalSqft).toBe(12);
    expect(quote.items![0].total).toBe(7200);
    expect(quote.subtotal).toBe(7200);
    expect(quote.gstAmount).toBe(1296);
    expect(quote.grandTotal).toBe(8496);

    const converted = await invoiceService.convertQuoteToInvoice(quote.id);
    expect(converted.items![0].totalSqft).toBe(12);
    expect(converted.items![0].total).toBe(7200);
    expect(converted.subtotal).toBe(7200);
    expect(converted.gstAmount).toBe(1296);
    expect(converted.grandTotal).toBe(8496);
  });

  it("merges posted offcuts in ShopStockService and uses inventory in MaterialPlanService", async () => {
    await shopStockService.postOffcuts([
      { sectionName: "18mm 2-Track Outer", finishColor: "White", lengthInches: 60, sourceBarIndex: 1 },
      { sectionName: "18mm 2-Track Outer", finishColor: "White", lengthInches: 60, sourceBarIndex: 2 },
    ]);
    const stock = await shopStockService.getAll();
    expect(stock).toHaveLength(1);
    expect(stock[0].quantity).toBe(2);

    const client = await clientService.create({ fullName: "Material Client" });
    const inv = await invoiceService.create({
      clientId: client.id,
      clientAddress: "Main Road",
      items: [
        {
          name: "Sliding window (Ind Window 18mm Sliding)",
          length: 48,
          width: 48,
          rate: 300,
          quantity: 1,
          spec: {
            itemType: "Sliding window",
            category: "Ind Window 18mm Sliding",
            color: "White",
            pipeDetail: "",
            floorLocation: "",
            roomLocation: "",
            hardware: { bearing: "Standard", lock: "Star Lock", woolPile: true, screwCount: 8, gasket: "EPDM" },
          },
        },
      ],
    });

    const plan = await materialPlanService.buildPlanForInvoice(inv.id);
    expect(plan.summary.totalUnits).toBe(1);
    const outerPlan = plan.barPlans.find((b) => b.sectionName === "18mm 2-Track Outer");
    expect(outerPlan?.inventoryBarsUsed).toBe(2);
  });

  it("runs QuickCalculatorService with custom inset overrides and persists snapshots", async () => {
    await catalogService.saveCustomItem({
      kind: "INSET",
      slug: "sliding_18mm_2t",
      name: "Custom 18mm",
      configJson: JSON.stringify({ outerSectionName: "Custom Heavy 18mm Track" }),
    });

    const calc = await quickCalculatorService.calculate({
      typologySlug: "sliding_18mm_2t",
      widthInches: 60,
      heightInches: 48,
      quantity: 1,
    });
    expect(
      calc.cutList.aluminiumCuts.some((c) => c.sectionName === "Custom Heavy 18mm Track"),
    ).toBe(true);

    const saved = await quickCalculatorService.saveCalculation({
      title: "Hall Window",
      typologySlug: "sliding_18mm_2t",
      widthInches: 60,
      heightInches: 48,
      quantity: 1,
    });
    expect((await quickCalculatorService.getSavedCalculations())).toHaveLength(1);
    await quickCalculatorService.deleteCalculation(saved.id);
    expect((await quickCalculatorService.getSavedCalculations())).toHaveLength(0);
  });

  it("records client payments, settles invoice status, and produces offline reports", async () => {
    const client = await clientService.create({ fullName: "Ledger Client" });
    const inv = await invoiceService.create({
      clientId: client.id,
      clientAddress: "Site A",
      items: [{ name: "Door", length: 7, width: 3, rate: 500, quantity: 1 }],
      advancePayment: 2500,
    });
    // subtotal = 10500, grandTotal (remaining) = 8000
    await paymentLedgerService.recordPayment({
      clientId: client.id,
      invoiceId: inv.id,
      amount: 8000,
      method: "UPI",
    });

    const ledger = await paymentLedgerService.getClientLedger(client.id);
    expect(ledger.totalBilled).toBe(10500);
    expect(ledger.totalPaid).toBe(10500);
    expect(ledger.balanceDue).toBe(0);
    expect(ledger.invoices[0].status).toBe("PAID");

    const report = await reportsService.getOfflineReport();
    expect(report.invoiceCount).toBe(1);
    expect(report.paidInvoiceTotal).toBe(8000);
    expect(report.recordedPaymentsTotal).toBe(8000);
  });

  it("creates and restores offline backup bundles via BackupService", async () => {
    const restoredBundles: AluMetricBackupBundle[] = [];
    const snapshot: BackupDataSnapshot = {
      businessSettings: await settingsRepo.get(),
      clients: [],
      invoices: [],
      clientPayments: [],
      shopStockPieces: [],
      shopCatalogItems: [],
      quickCalculations: [],
    };
    const gateway: IBackupGateway = {
      exportSnapshot: async () => snapshot,
      restoreSnapshot: async (bundle) => {
        restoredBundles.push(bundle);
      },
    };

    const backupService = new BackupService(gateway, { now });
    const payload = await backupService.createBackupPayload();
    expect(payload.fileName).toBe("alumetric-backup-2026-12-07.json");

    const parsed = await backupService.restoreFromJson(payload.json);
    expect(parsed.schemaVersion).toBe(1);
    expect(restoredBundles[0]?.appName).toBe("AluMetric");
  });
});
