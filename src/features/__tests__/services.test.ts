import {
  BusinessSettings,
  Client,
  ConflictError,
  DashboardAggregates,
  IClientRepository,
  IInvoiceRepository,
  ISettingsRepository,
  Invoice,
  InvoiceStatus,
  NotFoundError,
  PersistClientRecord,
  PersistInvoiceRecord,
  UpdateClientRecord,
} from "@/core/domain";
import { ClientService } from "@/features/clients/services/ClientService";
import { DashBoardService } from "@/features/dashboard/services/DashBoardService";
import { InvoiceService } from "@/features/invoices/services/InvoiceService";
import { SettingsService } from "@/features/settings/services/SettingsService";
import { beforeEach, describe, expect, it } from "vitest";

class InMemoryClientRepository implements IClientRepository {
  clients: Client[] = [];

  async findAllActive(): Promise<Client[]> {
    return this.clients.filter((c) => c.deletedAt === null);
  }

  async findById(id: string): Promise<Client | null> {
    return this.clients.find((c) => c.id === id) ?? null;
  }

  async findActiveByPhone(
    phoneNo: string,
    excludeId?: string,
  ): Promise<Client | null> {
    return (
      this.clients.find(
        (c) =>
          c.deletedAt === null &&
          c.phoneNo === phoneNo &&
          (!excludeId || c.id !== excludeId),
      ) ?? null
    );
  }

  async create(record: PersistClientRecord): Promise<Client> {
    const client: Client = {
      id: record.id,
      fullName: record.fullName,
      phoneNo: record.phoneNo,
      gstin: record.gstin,
      createdAt: record.now,
      updatedAt: record.now,
      deletedAt: null,
    };
    this.clients.unshift(client);
    return client;
  }

  async update(id: string, record: UpdateClientRecord): Promise<Client> {
    const idx = this.clients.findIndex(
      (c) => c.id === id && c.deletedAt === null,
    );
    if (idx === -1) throw new NotFoundError("Client not found.");

    const current = this.clients[idx];
    const updated: Client = {
      ...current,
      ...(record.fullName !== undefined ? { fullName: record.fullName } : {}),
      ...(record.phoneNo !== undefined ? { phoneNo: record.phoneNo } : {}),
      ...(record.gstin !== undefined ? { gstin: record.gstin } : {}),
      updatedAt: record.now,
    };
    this.clients[idx] = updated;
    return updated;
  }

  async softDelete(id: string, now: string): Promise<void> {
    const client = this.clients.find(
      (c) => c.id === id && c.deletedAt === null,
    );
    if (!client) throw new NotFoundError("Client not found.");
    client.deletedAt = now;
    client.updatedAt = now;
  }
}

class InMemorySettingsRepository implements ISettingsRepository {
  settings: BusinessSettings = {
    businessName: "AluMetric Aluminium",
    address: "Rani",
    phone: "",
    email: "",
    gstin: "",
    invoicePrefix: "INV-",
    currency: "INR",
    bankDetails: "",
    darkMode: false,
  };

  async get(): Promise<BusinessSettings> {
    return { ...this.settings };
  }

  async save(settings: BusinessSettings): Promise<BusinessSettings> {
    this.settings = { ...settings };
    return { ...this.settings };
  }
}

class InMemoryInvoiceRepository implements IInvoiceRepository {
  invoices: Invoice[] = [];
  private sequences = new Map<string, number>();

  constructor(private readonly clientRepo: InMemoryClientRepository) {}

  async findAll(): Promise<Invoice[]> {
    return Promise.all(
      this.invoices.map(async (inv) => ({
        ...inv,
        client: (await this.clientRepo.findById(inv.clientId)) ?? undefined,
      })),
    );
  }

  async findById(id: string): Promise<Invoice | null> {
    const inv = this.invoices.find((i) => i.id === id);
    if (!inv) return null;
    return {
      ...inv,
      client: (await this.clientRepo.findById(inv.clientId)) ?? undefined,
    };
  }

  async createWithItems(record: PersistInvoiceRecord): Promise<Invoice> {
    const nextSeq = (this.sequences.get(record.prefix) ?? 0) + 1;
    this.sequences.set(record.prefix, nextSeq);
    const invoiceNo = `${record.prefix}${String(nextSeq).padStart(4, "0")}`;

    const invoice: Invoice = {
      id: record.id,
      invoiceNo,
      status: "UNPAID",
      clientAddress: record.clientAddress,
      discount: record.discount,
      advancePayment: record.advancePayment,
      subtotal: record.subtotal,
      grandTotal: record.grandTotal,
      clientId: record.clientId,
      createdAt: record.now,
      updatedAt: record.now,
      items: record.items.map((item) => ({
        ...item,
        invoiceId: record.id,
      })),
    };
    this.invoices.unshift(invoice);
    return (await this.findById(record.id))!;
  }

  async updateStatus(
    id: string,
    status: InvoiceStatus,
    now: string,
  ): Promise<Invoice> {
    const inv = this.invoices.find((i) => i.id === id);
    if (!inv) throw new NotFoundError("Invoice not found.");
    inv.status = status;
    inv.updatedAt = now;
    return (await this.findById(id))!;
  }

  async getDashboardAggregates(): Promise<DashboardAggregates> {
    return this.invoices.reduce<DashboardAggregates>(
      (acc, inv) => {
        if (inv.status === "PAID") {
          acc.paidTotal += inv.grandTotal;
          acc.paidCount += 1;
        } else {
          acc.unpaidTotal += inv.grandTotal;
          acc.unpaidCount += 1;
        }
        return acc;
      },
      { paidTotal: 0, unpaidTotal: 0, paidCount: 0, unpaidCount: 0 },
    );
  }
}

describe("Application Services (in-memory)", () => {
  let idCounter = 0;
  const generateId = () => `id-${++idCounter}`;
  const now = () => "2026-12-07T10:00:00.000Z";

  let clientRepo: InMemoryClientRepository;
  let settingsRepo: InMemorySettingsRepository;
  let invoiceRepo: InMemoryInvoiceRepository;

  let clientService: ClientService;
  let settingsService: SettingsService;
  let invoiceService: InvoiceService;
  let dashboardService: DashBoardService;

  beforeEach(() => {
    idCounter = 0;
    clientRepo = new InMemoryClientRepository();
    settingsRepo = new InMemorySettingsRepository();
    invoiceRepo = new InMemoryInvoiceRepository(clientRepo);

    clientService = new ClientService(clientRepo, { generateId, now });
    settingsService = new SettingsService(settingsRepo, { now });
    invoiceService = new InvoiceService(
      invoiceRepo,
      clientRepo,
      settingsRepo,
      { generateId, now },
    );
    dashboardService = new DashBoardService(invoiceRepo);
  });

  it("allows multiple clients without phone numbers and prevents duplicate active phones", async () => {
    const c1 = await clientService.create({ fullName: "Client One" });
    const c2 = await clientService.create({ fullName: "Client Two" });
    expect(c1.phoneNo).toBeNull();
    expect(c2.phoneNo).toBeNull();

    await clientService.create({
      fullName: "Client Three",
      phoneNo: "+91 9876543210",
    });

    await expect(
      clientService.create({
        fullName: "Duplicate",
        phoneNo: "+91 9876543210",
      }),
    ).rejects.toThrow(ConflictError);
  });

  it("allows re-creating a phone number after soft deletion and supports partial updates", async () => {
    const created = await clientService.create({
      fullName: "Old Name",
      phoneNo: "9876543210",
    });

    const updated = await clientService.update(created.id, {
      fullName: "New Name",
      gstin: "08aaaaa0000a1z5",
    });
    expect(updated.fullName).toBe("New Name");
    expect(updated.gstin).toBe("08AAAAA0000A1Z5");

    await clientService.delete(created.id);
    expect(await clientService.getAll()).toHaveLength(0);

    const recreated = await clientService.create({
      fullName: "Re-added",
      phoneNo: "9876543210",
    });
    expect(recreated.fullName).toBe("Re-added");
  });

  it("creates sequential invoices using persisted prefix and computes dashboard stats", async () => {
    await settingsService.saveSettings({
      businessName: "Jai Ambaji Aluminium",
      address: "Rani",
      phone: "9784060243",
      gstin: "",
      invoicePrefix: "ALU-",
      currency: "INR",
      darkMode: false,
    });

    const client = await clientService.create({ fullName: "Mohan Lal" });

    const inv1 = await invoiceService.create({
      clientId: client.id,
      clientAddress: "Pali",
      items: [{ name: "Window", length: 5, width: 4, rate: 300, quantity: 1 }],
      discount: 1000,
    });
    expect(inv1.invoiceNo).toBe("ALU-0001");
    expect(inv1.grandTotal).toBe(5000);

    const inv2 = await invoiceService.create({
      clientId: client.id,
      clientAddress: "Pali",
      items: [{ name: "Door", length: 5, width: 4, rate: 250, quantity: 1 }],
    });
    expect(inv2.invoiceNo).toBe("ALU-0002");
    expect(inv2.grandTotal).toBe(5000);

    await invoiceService.updateStatus(inv1.id, "PAID");

    const stats = await dashboardService.getStats();
    expect(stats).toEqual({
      totalVolume: 10000,
      totalReceivable: 5000,
      paidTotal: 5000,
      unpaidTotal: 5000,
      paidCount: 1,
      unpaidCount: 1,
      percentPaid: "50%",
    });
  });

  it("rejects invoice creation for missing or soft-deleted clients", async () => {
    const client = await clientService.create({ fullName: "Deleted Client" });
    await clientService.delete(client.id);

    await expect(
      invoiceService.create({
        clientId: client.id,
        clientAddress: "Rani",
        items: [{ name: "Window", length: 2, width: 2, rate: 100, quantity: 1 }],
      }),
    ).rejects.toThrow(NotFoundError);
  });

  it("persists structured fabrication specifications on invoice items", async () => {
    const client = await clientService.create({ fullName: "Spec Client" });
    const created = await invoiceService.create({
      clientId: client.id,
      clientAddress: "Main Market",
      items: [
        {
          name: "Sliding window (Ind Window 18mm Sliding)",
          length: 48,
          width: 36,
          rate: 300,
          quantity: 1,
          spec: {
            itemType: "Sliding window",
            category: "Ind Window 18mm Sliding",
            color: "White",
            pipeDetail: "40mm Handle",
            floorLocation: "First Floor",
            roomLocation: "Hall",
            hardware: {
              bearing: "Heavy Duty Bearing",
              lock: "Star Lock",
              woolPile: true,
              screwCount: 16,
              gasket: "EPDM",
            },
          },
        },
      ],
    });

    const loaded = await invoiceService.getById(created.id);
    expect(loaded.items?.[0].spec?.category).toBe("Ind Window 18mm Sliding");
    expect(loaded.items?.[0].spec?.hardware.gasket).toBe("EPDM");
    expect(loaded.items?.[0].spec?.roomLocation).toBe("Hall");
  });
});
