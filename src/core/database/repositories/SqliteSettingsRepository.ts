import {
  BusinessSettings,
  DatabaseError,
  ISettingsRepository,
} from "@/core/domain";
import { getDatabase } from "../client";
import { DEFAULT_BUSINESS_SETTINGS } from "../migrations";

interface SettingsRow {
  business_name: string;
  address: string;
  phone: string;
  email: string;
  gstin: string;
  invoice_prefix: string;
  currency: string;
  bank_details: string;
  dark_mode: number;
}

const mapSettingsRow = (row: SettingsRow): BusinessSettings => ({
  businessName: row.business_name,
  address: row.address,
  phone: row.phone,
  email: row.email,
  gstin: row.gstin,
  invoicePrefix: row.invoice_prefix,
  currency: "INR",
  bankDetails: row.bank_details,
  darkMode: row.dark_mode === 1,
});

export class SqliteSettingsRepository implements ISettingsRepository {
  async get(): Promise<BusinessSettings> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<SettingsRow>(
        `SELECT business_name, address, phone, email, gstin,
                invoice_prefix, currency, bank_details, dark_mode
         FROM business_settings
         WHERE id = 1`,
      );
      return row ? mapSettingsRow(row) : { ...DEFAULT_BUSINESS_SETTINGS };
    } catch (error) {
      throw new DatabaseError("Failed to load business settings.", error);
    }
  }

  async save(
    settings: BusinessSettings,
    now: string,
  ): Promise<BusinessSettings> {
    try {
      const db = await getDatabase();
      await db.runAsync(
        `INSERT INTO business_settings (
          id, business_name, address, phone, email, gstin,
          invoice_prefix, currency, bank_details, dark_mode, updated_at
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
          updated_at = excluded.updated_at`,
        [
          settings.businessName,
          settings.address,
          settings.phone,
          settings.email,
          settings.gstin,
          settings.invoicePrefix,
          settings.currency,
          settings.bankDetails,
          settings.darkMode ? 1 : 0,
          now,
        ],
      );
      return settings;
    } catch (error) {
      throw new DatabaseError("Failed to save business settings.", error);
    }
  }
}
