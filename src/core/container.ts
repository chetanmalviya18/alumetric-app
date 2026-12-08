import {
  generateId,
  SqliteBackupGateway,
  SqliteCatalogRepository,
  SqliteClientRepository,
  SqliteInvoiceRepository,
  SqlitePaymentRepository,
  SqliteQuickCalcRepository,
  SqliteSettingsRepository,
  SqliteShopStockRepository,
} from "@/core/database";
import { ExpoPdfAdapter, PdfService } from "@/core/pdf";
import { QuickCalculatorService } from "@/features/calculator/services/QuickCalculatorService";
import { ClientService } from "@/features/clients/services/ClientService";
import { PaymentLedgerService } from "@/features/clients/services/PaymentLedgerService";
import { DashBoardService } from "@/features/dashboard/services/DashBoardService";
import { InvoiceService } from "@/features/invoices/services/InvoiceService";
import { CatalogService } from "@/features/materials/services/CatalogService";
import { MaterialPlanService } from "@/features/materials/services/MaterialPlanService";
import { ShopStockService } from "@/features/materials/services/ShopStockService";
import { ReportsService } from "@/features/reports/services/ReportsService";
import { BackupService } from "@/features/settings/services/BackupService";
import { SettingsService } from "@/features/settings/services/SettingsService";

export interface AppContainer {
  clientService: ClientService;
  invoiceService: InvoiceService;
  dashboardService: DashBoardService;
  settingsService: SettingsService;
  pdfService: PdfService;
  shopStockService: ShopStockService;
  catalogService: CatalogService;
  materialPlanService: MaterialPlanService;
  quickCalculatorService: QuickCalculatorService;
  paymentLedgerService: PaymentLedgerService;
  reportsService: ReportsService;
  backupService: BackupService;
}

let containerInstance: AppContainer | null = null;

/**
 * Composition root wiring SQLite infrastructure repositories into application services.
 */
export const getContainer = (): AppContainer => {
  if (!containerInstance) {
    const clientRepository = new SqliteClientRepository();
    const invoiceRepository = new SqliteInvoiceRepository();
    const settingsRepository = new SqliteSettingsRepository();
    const paymentRepository = new SqlitePaymentRepository();
    const stockRepository = new SqliteShopStockRepository();
    const catalogRepository = new SqliteCatalogRepository();
    const quickCalcRepository = new SqliteQuickCalcRepository();
    const pdfAdapter = new ExpoPdfAdapter();

    const catalogService = new CatalogService(catalogRepository, { generateId });
    const backupGateway = new SqliteBackupGateway(
      settingsRepository,
      clientRepository,
      invoiceRepository,
      paymentRepository,
      stockRepository,
      catalogRepository,
      quickCalcRepository,
    );

    containerInstance = {
      clientService: new ClientService(clientRepository, { generateId }),
      invoiceService: new InvoiceService(
        invoiceRepository,
        clientRepository,
        settingsRepository,
        { generateId },
      ),
      dashboardService: new DashBoardService(invoiceRepository),
      settingsService: new SettingsService(settingsRepository),
      pdfService: new PdfService(pdfAdapter, settingsRepository),
      shopStockService: new ShopStockService(stockRepository, { generateId }),
      catalogService,
      materialPlanService: new MaterialPlanService(
        invoiceRepository,
        stockRepository,
        settingsRepository,
        catalogService,
      ),
      quickCalculatorService: new QuickCalculatorService(
        quickCalcRepository,
        settingsRepository,
        catalogService,
        { generateId },
      ),
      paymentLedgerService: new PaymentLedgerService(
        paymentRepository,
        clientRepository,
        invoiceRepository,
        { generateId },
      ),
      reportsService: new ReportsService(invoiceRepository, paymentRepository),
      backupService: new BackupService(backupGateway),
    };
  }

  return containerInstance;
};
