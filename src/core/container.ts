import {
  generateId,
  SqliteClientRepository,
  SqliteInvoiceRepository,
  SqliteSettingsRepository,
} from "@/core/database";
import { ExpoPdfAdapter, PdfService } from "@/core/pdf";
import { ClientService } from "@/features/clients/services/ClientService";
import { DashBoardService } from "@/features/dashboard/services/DashBoardService";
import { InvoiceService } from "@/features/invoices/services/InvoiceService";
import { SettingsService } from "@/features/settings/services/SettingsService";

export interface AppContainer {
  clientService: ClientService;
  invoiceService: InvoiceService;
  dashboardService: DashBoardService;
  settingsService: SettingsService;
  pdfService: PdfService;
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
    const pdfAdapter = new ExpoPdfAdapter();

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
    };
  }

  return containerInstance;
};
