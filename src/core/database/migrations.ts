import { BusinessSettings, DatabaseError } from "@/core/domain";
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
