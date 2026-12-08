import {
  BusinessSettings,
  calculateAreaSqftFromInches,
  calculateDocumentTotals,
  DatabaseError,
  ExtraChargeLine,
  GstMode,
  round2,
} from "@/core/domain";
import { SQLiteDatabase } from "expo-sqlite";

export type SQLiteExecutor = Pick<
  SQLiteDatabase,
  "execAsync" | "runAsync" | "getFirstAsync" | "getAllAsync"
>;

export interface Migration {
  version: number;
  name: string;
  up: (db: SQLiteExecutor) => Promise<void>;
}

export const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: "AluMetric Aluminium",
  address: "",
  phone: "",
  email: "",
  gstin: "",
  invoicePrefix: "INV-",
  currency: "INR",
  bankDetails: "",
  darkMode: false,
  dimensionUnit: "inch",
  squareUpStepInches: 0,
  minBillableSqft: 0,
  defaultStockLengthFt: 16,
  sawKerfMm: 4,
  gstMode: "NONE",
  gstRate: 18,
  quotePrefix: "QT-",
  defaultTerms: "",
  appLockEnabled: false,
  defaultRatePerSqft: 0,
  defaultRatesByType: {},
  customPresets: {},
};

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: "initial_schema_and_default_settings",
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS clients (
          id TEXT PRIMARY KEY NOT NULL,
          full_name TEXT NOT NULL,
          phone_no TEXT,
          gstin TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          deleted_at TEXT
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_clients_phone_active
          ON clients(phone_no)
          WHERE deleted_at IS NULL AND phone_no IS NOT NULL;

        CREATE INDEX IF NOT EXISTS idx_clients_deleted_at
          ON clients(deleted_at);

        CREATE TABLE IF NOT EXISTS invoices (
          id TEXT PRIMARY KEY NOT NULL,
          invoice_no TEXT NOT NULL UNIQUE,
          status TEXT NOT NULL CHECK (status IN ('PAID', 'UNPAID')) DEFAULT 'UNPAID',
          client_address TEXT NOT NULL DEFAULT '',
          discount REAL NOT NULL DEFAULT 0,
          advance_payment REAL NOT NULL DEFAULT 0,
          subtotal REAL NOT NULL,
          grand_total REAL NOT NULL,
          client_id TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          FOREIGN KEY (client_id) REFERENCES clients(id)
        );

        CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON invoices(client_id);
        CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
        CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON invoices(created_at DESC);

        CREATE TABLE IF NOT EXISTS invoice_items (
          id TEXT PRIMARY KEY NOT NULL,
          invoice_id TEXT NOT NULL,
          name TEXT NOT NULL,
          length REAL NOT NULL,
          width REAL NOT NULL,
          rate REAL NOT NULL,
          quantity REAL NOT NULL DEFAULT 1,
          total_sqft REAL NOT NULL,
          total REAL NOT NULL,
          FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON invoice_items(invoice_id);

        CREATE TABLE IF NOT EXISTS business_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          business_name TEXT NOT NULL,
          address TEXT NOT NULL,
          phone TEXT NOT NULL DEFAULT '',
          email TEXT NOT NULL DEFAULT '',
          gstin TEXT NOT NULL DEFAULT '',
          invoice_prefix TEXT NOT NULL DEFAULT 'INV-',
          currency TEXT NOT NULL DEFAULT 'INR',
          bank_details TEXT NOT NULL DEFAULT '',
          dark_mode INTEGER NOT NULL DEFAULT 0,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS invoice_sequences (
          prefix TEXT PRIMARY KEY NOT NULL,
          last_number INTEGER NOT NULL DEFAULT 0
        );
      `);

      const now = new Date().toISOString();
      await db.runAsync(
        `INSERT OR IGNORE INTO business_settings (
          id, business_name, address, phone, email, gstin,
          invoice_prefix, currency, bank_details, dark_mode, updated_at
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          DEFAULT_BUSINESS_SETTINGS.businessName,
          DEFAULT_BUSINESS_SETTINGS.address,
          DEFAULT_BUSINESS_SETTINGS.phone,
          DEFAULT_BUSINESS_SETTINGS.email,
          DEFAULT_BUSINESS_SETTINGS.gstin,
          DEFAULT_BUSINESS_SETTINGS.invoicePrefix,
          DEFAULT_BUSINESS_SETTINGS.currency,
          DEFAULT_BUSINESS_SETTINGS.bankDetails,
          DEFAULT_BUSINESS_SETTINGS.darkMode ? 1 : 0,
          now,
        ],
      );
    },
  },
  {
    version: 2,
    name: "add_invoice_item_spec_json",
    up: async (db) => {
      await db.execAsync(`
        ALTER TABLE invoice_items ADD COLUMN spec_json TEXT;
      `);
    },
  },
  {
    version: 3,
    name: "offline_fabrication_suite_core",
    up: async (db) => {
      await db.execAsync(`
        ALTER TABLE business_settings ADD COLUMN dimension_unit TEXT NOT NULL DEFAULT 'inch';
        ALTER TABLE business_settings ADD COLUMN square_up_step_inches INTEGER NOT NULL DEFAULT 0;
        ALTER TABLE business_settings ADD COLUMN min_billable_sqft REAL NOT NULL DEFAULT 0;
        ALTER TABLE business_settings ADD COLUMN default_stock_length_ft REAL NOT NULL DEFAULT 16;
        ALTER TABLE business_settings ADD COLUMN saw_kerf_mm REAL NOT NULL DEFAULT 4;
        ALTER TABLE business_settings ADD COLUMN gst_mode TEXT NOT NULL DEFAULT 'NONE';
        ALTER TABLE business_settings ADD COLUMN gst_rate REAL NOT NULL DEFAULT 18;
        ALTER TABLE business_settings ADD COLUMN quote_prefix TEXT NOT NULL DEFAULT 'QT-';
        ALTER TABLE business_settings ADD COLUMN default_terms TEXT NOT NULL DEFAULT '';
        ALTER TABLE business_settings ADD COLUMN app_lock_enabled INTEGER NOT NULL DEFAULT 0;

        ALTER TABLE invoices ADD COLUMN doc_type TEXT NOT NULL DEFAULT 'INVOICE';
        ALTER TABLE invoices ADD COLUMN gst_mode TEXT NOT NULL DEFAULT 'NONE';
        ALTER TABLE invoices ADD COLUMN gst_rate REAL NOT NULL DEFAULT 0;
        ALTER TABLE invoices ADD COLUMN gst_amount REAL NOT NULL DEFAULT 0;
        ALTER TABLE invoices ADD COLUMN extra_charges_json TEXT;
        ALTER TABLE invoices ADD COLUMN terms_text TEXT NOT NULL DEFAULT '';
        ALTER TABLE invoices ADD COLUMN converted_from_quote_id TEXT;

        CREATE INDEX IF NOT EXISTS idx_invoices_doc_type ON invoices(doc_type);

        CREATE TABLE IF NOT EXISTS client_payments (
          id TEXT PRIMARY KEY NOT NULL,
          client_id TEXT NOT NULL,
          invoice_id TEXT,
          amount REAL NOT NULL,
          payment_date TEXT NOT NULL,
          method TEXT NOT NULL DEFAULT 'CASH',
          note TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          FOREIGN KEY (client_id) REFERENCES clients(id),
          FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_client_payments_client_id ON client_payments(client_id);
        CREATE INDEX IF NOT EXISTS idx_client_payments_invoice_id ON client_payments(invoice_id);

        CREATE TABLE IF NOT EXISTS shop_stock_pieces (
          id TEXT PRIMARY KEY NOT NULL,
          section_name TEXT NOT NULL,
          company_name TEXT NOT NULL DEFAULT 'Standard',
          finish_color TEXT NOT NULL DEFAULT 'Anodized',
          length_inches REAL NOT NULL,
          quantity INTEGER NOT NULL DEFAULT 1,
          is_offcut INTEGER NOT NULL DEFAULT 0,
          source_note TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_shop_stock_section ON shop_stock_pieces(section_name, finish_color);

        CREATE TABLE IF NOT EXISTS shop_catalog_items (
          id TEXT PRIMARY KEY NOT NULL,
          kind TEXT NOT NULL CHECK (kind IN ('COMPANY', 'COLOR', 'CATEGORY', 'INSET')),
          slug TEXT NOT NULL,
          name TEXT NOT NULL,
          parent_slug TEXT,
          config_json TEXT NOT NULL DEFAULT '{}',
          is_custom INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_shop_catalog_kind_slug ON shop_catalog_items(kind, slug);

        CREATE TABLE IF NOT EXISTS quick_calculations (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          typology_slug TEXT NOT NULL,
          width_inches REAL NOT NULL,
          height_inches REAL NOT NULL,
          quantity INTEGER NOT NULL DEFAULT 1,
          config_json TEXT NOT NULL DEFAULT '{}',
          created_at TEXT NOT NULL
        );
      `);
    },
  },
  {
    version: 4,
    name: "repair_inch_sqft_totals",
    up: async (db) => {
      const settingsRow = await db.getFirstAsync<{
        min_billable_sqft: number | null;
        square_up_step_inches: number | null;
      }>(
        `SELECT min_billable_sqft, square_up_step_inches FROM business_settings WHERE id = 1`,
      );
      const minSqft = Number(settingsRow?.min_billable_sqft ?? 0) || 0;
      const stepInches = Number(settingsRow?.square_up_step_inches ?? 0) || 0;

      const invoices = await db.getAllAsync<{
        id: string;
        discount: number;
        advance_payment: number;
        gst_mode: string | null;
        gst_rate: number | null;
        extra_charges_json: string | null;
      }>(
        `SELECT id, discount, advance_payment, gst_mode, gst_rate, extra_charges_json FROM invoices`,
      );

      for (const inv of invoices) {
        const items = await db.getAllAsync<{
          id: string;
          name: string;
          length: number;
          width: number;
          rate: number;
          quantity: number;
          total_sqft: number;
          spec_json: string | null;
        }>(
          `SELECT id, name, length, width, rate, quantity, total_sqft, spec_json
           FROM invoice_items
           WHERE invoice_id = ?`,
          [inv.id],
        );

        let needsRepair = false;
        const repairedInputs = items.map((item) => {
          const length = Number(item.length) || 0;
          const width = Number(item.width) || 0;
          const storedSqft = Number(item.total_sqft) || 0;
          const rawInchSq = length * width;
          const isLegacyInchInflated =
            item.spec_json !== null &&
            rawInchSq >= 100 &&
            Math.abs(storedSqft - round2(rawInchSq)) < 0.05;

          if (isLegacyInchInflated) {
            needsRepair = true;
            const corrected = calculateAreaSqftFromInches(
              length,
              width,
              minSqft,
              stepInches,
            ).billableSqft;
            return {
              id: item.id,
              name: item.name,
              length,
              width,
              rate: Number(item.rate) || 0,
              quantity: Number(item.quantity) || 1,
              billableSqft: corrected,
              changed: true,
            };
          }

          return {
            id: item.id,
            name: item.name,
            length,
            width,
            rate: Number(item.rate) || 0,
            quantity: Number(item.quantity) || 1,
            billableSqft: storedSqft,
            changed: false,
          };
        });

        if (!needsRepair) {
          continue;
        }

        let extraCharges: ExtraChargeLine[] = [];
        if (inv.extra_charges_json) {
          try {
            extraCharges = JSON.parse(inv.extra_charges_json) as ExtraChargeLine[];
          } catch {
            extraCharges = [];
          }
        }

        const totals = calculateDocumentTotals(repairedInputs, {
          discount: Number(inv.discount) || 0,
          advancePayment: Number(inv.advance_payment) || 0,
          extraCharges,
          gstMode: (inv.gst_mode as GstMode | null) ?? "NONE",
          gstRate: Number(inv.gst_rate ?? 0) || 0,
        });

        for (let idx = 0; idx < repairedInputs.length; idx++) {
          const itemInput = repairedInputs[idx];
          const calculated = totals.items[idx];
          if (itemInput.changed && calculated) {
            await db.runAsync(
              `UPDATE invoice_items SET total_sqft = ?, total = ? WHERE id = ?`,
              [calculated.totalSqft, calculated.total, itemInput.id],
            );
          }
        }

        const repairedGrandTotal = Math.max(0, totals.balanceDue);
        await db.runAsync(
          `UPDATE invoices SET subtotal = ?, gst_amount = ?, grand_total = ? WHERE id = ?`,
          [totals.subtotal, totals.gstAmount, repairedGrandTotal, inv.id],
        );
      }
    },
  },
  {
    version: 5,
    name: "add_custom_rates_and_presets",
    up: async (db) => {
      await db.execAsync(`
        ALTER TABLE business_settings ADD COLUMN default_rate_per_sqft REAL NOT NULL DEFAULT 0;
        ALTER TABLE business_settings ADD COLUMN default_rates_json TEXT NOT NULL DEFAULT '{}';
        ALTER TABLE business_settings ADD COLUMN custom_presets_json TEXT NOT NULL DEFAULT '{}';
      `);
    },
  },
];

/**
 * Applies any pending SQLite schema migrations atomically using PRAGMA user_version.
 */
export const runMigrations = async (db: SQLiteDatabase): Promise<void> => {
  try {
    const versionRow = await db.getFirstAsync<{ user_version: number }>(
      "PRAGMA user_version;",
    );
    const currentVersion = versionRow?.user_version ?? 0;

    const pending = MIGRATIONS.filter((m) => m.version > currentVersion).sort(
      (a, b) => a.version - b.version,
    );

    for (const migration of pending) {
      await db.withExclusiveTransactionAsync(async (txn) => {
        await migration.up(txn);
        await txn.execAsync(`PRAGMA user_version = ${migration.version};`);
      });
    }
  } catch (error) {
    throw new DatabaseError("Failed to run SQLite migrations.", error);
  }
};
