import {
  BusinessSettings,
  CustomShopPresets,
  DatabaseError,
  DimensionUnit,
  GstMode,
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
  dimension_unit: string | null;
  square_up_step_inches: number | null;
  min_billable_sqft: number | null;
  default_stock_length_ft: number | null;
  saw_kerf_mm: number | null;
  gst_mode: string | null;
  gst_rate: number | null;
  quote_prefix: string | null;
  default_terms: string | null;
  app_lock_enabled: number | null;
  default_rate_per_sqft: number | null;
  default_rates_json: string | null;
  custom_presets_json: string | null;
}

const parseJsonObject = <T>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
};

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
  dimensionUnit:
    (row.dimension_unit as DimensionUnit | null) ??
    DEFAULT_BUSINESS_SETTINGS.dimensionUnit,
  squareUpStepInches:
    row.square_up_step_inches ?? DEFAULT_BUSINESS_SETTINGS.squareUpStepInches,
  minBillableSqft:
    row.min_billable_sqft ?? DEFAULT_BUSINESS_SETTINGS.minBillableSqft,
  defaultStockLengthFt:
    row.default_stock_length_ft ??
    DEFAULT_BUSINESS_SETTINGS.defaultStockLengthFt,
  sawKerfMm: row.saw_kerf_mm ?? DEFAULT_BUSINESS_SETTINGS.sawKerfMm,
  gstMode: (row.gst_mode as GstMode | null) ?? DEFAULT_BUSINESS_SETTINGS.gstMode,
  gstRate: row.gst_rate ?? DEFAULT_BUSINESS_SETTINGS.gstRate,
  quotePrefix: row.quote_prefix ?? DEFAULT_BUSINESS_SETTINGS.quotePrefix,
  defaultTerms: row.default_terms ?? DEFAULT_BUSINESS_SETTINGS.defaultTerms,
  appLockEnabled:
    row.app_lock_enabled !== null
      ? row.app_lock_enabled === 1
      : DEFAULT_BUSINESS_SETTINGS.appLockEnabled,
  defaultRatePerSqft:
    row.default_rate_per_sqft ?? DEFAULT_BUSINESS_SETTINGS.defaultRatePerSqft,
  defaultRatesByType: parseJsonObject<Record<string, number>>(
    row.default_rates_json,
    {},
  ),
  customPresets: parseJsonObject<CustomShopPresets>(
    row.custom_presets_json,
    {},
  ),
});

export class SqliteSettingsRepository implements ISettingsRepository {
  async get(): Promise<BusinessSettings> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<SettingsRow>(
        `SELECT business_name, address, phone, email, gstin,
                invoice_prefix, currency, bank_details, dark_mode,
                dimension_unit, square_up_step_inches, min_billable_sqft,
                default_stock_length_ft, saw_kerf_mm, gst_mode, gst_rate,
                quote_prefix, default_terms, app_lock_enabled,
                default_rate_per_sqft, default_rates_json, custom_presets_json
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
      const merged: BusinessSettings = {
        ...DEFAULT_BUSINESS_SETTINGS,
        ...settings,
      };
      await db.runAsync(
        `INSERT INTO business_settings (
          id, business_name, address, phone, email, gstin,
          invoice_prefix, currency, bank_details, dark_mode,
          dimension_unit, square_up_step_inches, min_billable_sqft,
          default_stock_length_ft, saw_kerf_mm, gst_mode, gst_rate,
          quote_prefix, default_terms, app_lock_enabled,
          default_rate_per_sqft, default_rates_json, custom_presets_json, updated_at
        ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
          default_rate_per_sqft = excluded.default_rate_per_sqft,
          default_rates_json = excluded.default_rates_json,
          custom_presets_json = excluded.custom_presets_json,
          updated_at = excluded.updated_at`,
        [
          merged.businessName,
          merged.address,
          merged.phone,
          merged.email,
          merged.gstin,
          merged.invoicePrefix,
          merged.currency,
          merged.bankDetails,
          merged.darkMode ? 1 : 0,
          merged.dimensionUnit ?? "inch",
          merged.squareUpStepInches ?? 0,
          merged.minBillableSqft ?? 0,
          merged.defaultStockLengthFt ?? 16,
          merged.sawKerfMm ?? 4,
          merged.gstMode ?? "NONE",
          merged.gstRate ?? 18,
          merged.quotePrefix ?? "QT-",
          merged.defaultTerms ?? "",
          merged.appLockEnabled ? 1 : 0,
          merged.defaultRatePerSqft ?? 0,
          JSON.stringify(merged.defaultRatesByType ?? {}),
          JSON.stringify(merged.customPresets ?? {}),
          now,
        ],
      );
      return merged;
    } catch (error) {
      throw new DatabaseError("Failed to save business settings.", error);
    }
  }
}
