import {
  AluMetricBackupBundle,
  BackupDataSnapshot,
  DatabaseError,
} from "@/core/domain";
import { IBackupGateway } from "@/features/settings/services/BackupService";
import { getDatabase } from "./client";
import {
  SqliteCatalogRepository,
  SqliteClientRepository,
  SqliteInvoiceRepository,
  SqlitePaymentRepository,
  SqliteQuickCalcRepository,
  SqliteSettingsRepository,
  SqliteShopStockRepository,
} from "./repositories";

export class SqliteBackupGateway implements IBackupGateway {
  constructor(
    private readonly settingsRepo: SqliteSettingsRepository,
    private readonly clientRepo: SqliteClientRepository,
    private readonly invoiceRepo: SqliteInvoiceRepository,
    private readonly paymentRepo: SqlitePaymentRepository,
    private readonly stockRepo: SqliteShopStockRepository,
    private readonly catalogRepo: SqliteCatalogRepository,
    private readonly quickCalcRepo: SqliteQuickCalcRepository,
  ) {}

  async exportSnapshot(): Promise<BackupDataSnapshot> {
    const [
      businessSettings,
      clients,
      invoiceHeaders,
      clientPayments,
      shopStockPieces,
      shopCatalogItems,
      quickCalculations,
    ] = await Promise.all([
      this.settingsRepo.get(),
      this.clientRepo.findAllActive(),
      this.invoiceRepo.findAll(),
      this.paymentRepo.findAll(),
      this.stockRepo.findAll(),
      this.catalogRepo.findAll(),
      this.quickCalcRepo.findAll(),
    ]);

    const invoices = (
      await Promise.all(
        invoiceHeaders.map((inv) => this.invoiceRepo.findById(inv.id)),
      )
    ).filter((inv): inv is NonNullable<typeof inv> => inv !== null);

    return {
      businessSettings,
      clients,
      invoices,
      clientPayments,
      shopStockPieces,
      shopCatalogItems,
      quickCalculations,
    };
  }

  async restoreSnapshot(bundle: AluMetricBackupBundle): Promise<void> {
    try {
      const db = await getDatabase();
      const { data } = bundle;
      const now = new Date().toISOString();

      await db.withExclusiveTransactionAsync(async (txn) => {
        await txn.execAsync(`
          DELETE FROM client_payments;
          DELETE FROM invoice_items;
          DELETE FROM invoices;
          DELETE FROM clients;
          DELETE FROM shop_stock_pieces;
          DELETE FROM shop_catalog_items;
          DELETE FROM quick_calculations;
          DELETE FROM invoice_sequences;
        `);

        const s = data.businessSettings;
        await txn.runAsync(
          `INSERT INTO business_settings (
            id, business_name, address, phone, email, gstin,
            invoice_prefix, currency, bank_details, dark_mode,
            dimension_unit, square_up_step_inches, min_billable_sqft,
            default_stock_length_ft, saw_kerf_mm, gst_mode, gst_rate,
            quote_prefix, default_terms, app_lock_enabled, updated_at
          ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            business_name = excluded.business_name,
            address = excluded.address,
            phone = excluded.phone,
            email = excluded.email,
            gstin = excluded.gstin,
            invoice_prefix = excluded.invoice_prefix,
            currency = excluded.currency,
            bank_details = excluded.bank_details,
            dark_mode = excluded.dark_mode,
            dimension_unit = excluded.dimension_unit,
            square_up_step_inches = excluded.square_up_step_inches,
            min_billable_sqft = excluded.min_billable_sqft,
            default_stock_length_ft = excluded.default_stock_length_ft,
            saw_kerf_mm = excluded.saw_kerf_mm,
            gst_mode = excluded.gst_mode,
            gst_rate = excluded.gst_rate,
            quote_prefix = excluded.quote_prefix,
            default_terms = excluded.default_terms,
            app_lock_enabled = excluded.app_lock_enabled,
            updated_at = excluded.updated_at`,
          [
            s.businessName,
            s.address ?? "",
            s.phone ?? "",
            s.email ?? "",
            s.gstin ?? "",
            s.invoicePrefix ?? "INV-",
            s.currency ?? "INR",
            s.bankDetails ?? "",
            s.darkMode ? 1 : 0,
            s.dimensionUnit ?? "inch",
            s.squareUpStepInches ?? 0,
            s.minBillableSqft ?? 0,
            s.defaultStockLengthFt ?? 16,
            s.sawKerfMm ?? 4,
            s.gstMode ?? "NONE",
            s.gstRate ?? 18,
            s.quotePrefix ?? "QT-",
            s.defaultTerms ?? "",
            s.appLockEnabled ? 1 : 0,
            now,
          ],
        );

        for (const c of data.clients) {
          await txn.runAsync(
            `INSERT INTO clients (id, full_name, phone_no, gstin, created_at, updated_at, deleted_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              c.id,
              c.fullName,
              c.phoneNo ?? null,
              c.gstin ?? null,
              c.createdAt,
              c.updatedAt,
              c.deletedAt ?? null,
            ],
          );
        }

        for (const inv of data.invoices) {
          await txn.runAsync(
            `INSERT INTO invoices (
              id, invoice_no, doc_type, status, client_address, discount,
              advance_payment, subtotal, grand_total, gst_mode, gst_rate,
              gst_amount, extra_charges_json, terms_text, converted_from_quote_id,
              client_id, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              inv.id,
              inv.invoiceNo,
              inv.docType ?? "INVOICE",
              inv.status,
              inv.clientAddress ?? "",
              inv.discount ?? 0,
              inv.advancePayment ?? 0,
              inv.subtotal,
              inv.grandTotal,
              inv.gstMode ?? "NONE",
              inv.gstRate ?? 0,
              inv.gstAmount ?? 0,
              inv.extraCharges && inv.extraCharges.length > 0
                ? JSON.stringify(inv.extraCharges)
                : null,
              inv.termsText ?? "",
              inv.convertedFromQuoteId ?? null,
              inv.clientId,
              inv.createdAt,
              inv.updatedAt,
            ],
          );

          for (const item of inv.items ?? []) {
            await txn.runAsync(
              `INSERT INTO invoice_items (
                id, invoice_id, name, length, width, rate, quantity,
                total_sqft, total, spec_json
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                item.id,
                inv.id,
                item.name,
                item.length,
                item.width,
                item.rate,
                item.quantity,
                item.totalSqft,
                item.total,
                item.spec ? JSON.stringify(item.spec) : null,
              ],
            );
          }
        }

        for (const p of data.clientPayments) {
          await txn.runAsync(
            `INSERT INTO client_payments (
              id, client_id, invoice_id, amount, payment_date, method, note, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              p.id,
              p.clientId,
              p.invoiceId ?? null,
              p.amount,
              p.paymentDate,
              p.method ?? "CASH",
              p.note ?? "",
              p.createdAt,
            ],
          );
        }

        for (const st of data.shopStockPieces) {
          await txn.runAsync(
            `INSERT INTO shop_stock_pieces (
              id, section_name, company_name, finish_color, length_inches,
              quantity, is_offcut, source_note, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              st.id,
              st.sectionName,
              st.companyName ?? "Standard",
              st.finishColor ?? "Anodized",
              st.lengthInches,
              st.quantity ?? 1,
              st.isOffcut ? 1 : 0,
              st.sourceNote ?? "",
              st.createdAt,
              st.updatedAt,
            ],
          );
        }

        for (const cat of data.shopCatalogItems) {
          await txn.runAsync(
            `INSERT INTO shop_catalog_items (
              id, kind, slug, name, parent_slug, config_json, is_custom, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              cat.id,
              cat.kind,
              cat.slug,
              cat.name,
              cat.parentSlug ?? null,
              cat.configJson ?? "{}",
              cat.isCustom ? 1 : 0,
              cat.createdAt,
              cat.updatedAt,
            ],
          );
        }

        for (const qc of data.quickCalculations) {
          await txn.runAsync(
            `INSERT INTO quick_calculations (
              id, title, typology_slug, width_inches, height_inches,
              quantity, config_json, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              qc.id,
              qc.title,
              qc.typologySlug,
              qc.widthInches,
              qc.heightInches,
              qc.quantity,
              qc.configJson ?? "{}",
              qc.createdAt,
            ],
          );
        }
      });
    } catch (error) {
      throw new DatabaseError("Failed to restore database from backup.", error);
    }
  }
}
