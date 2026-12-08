import { ValidationError } from "./errors";
import {
  BusinessSettings,
  Client,
  ClientPayment,
  Invoice,
  QuickCalculation,
  ShopCatalogItem,
  ShopStockPiece,
} from "./types";

export const BACKUP_SCHEMA_VERSION = 1;

export interface BackupDataSnapshot {
  businessSettings: BusinessSettings;
  clients: Client[];
  invoices: Invoice[];
  clientPayments: ClientPayment[];
  shopStockPieces: ShopStockPiece[];
  shopCatalogItems: ShopCatalogItem[];
  quickCalculations: QuickCalculation[];
}

export interface AluMetricBackupBundle {
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  appName: "AluMetric";
  exportedAt: string;
  data: BackupDataSnapshot;
}

/**
 * Serializes an offline SQLite snapshot into a versioned JSON backup string.
 */
export const serializeBackupBundle = (
  data: BackupDataSnapshot,
  exportedAt = new Date().toISOString(),
): string => {
  const bundle: AluMetricBackupBundle = {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appName: "AluMetric",
    exportedAt,
    data: {
      businessSettings: data.businessSettings,
      clients: data.clients ?? [],
      invoices: data.invoices ?? [],
      clientPayments: data.clientPayments ?? [],
      shopStockPieces: data.shopStockPieces ?? [],
      shopCatalogItems: data.shopCatalogItems ?? [],
      quickCalculations: data.quickCalculations ?? [],
    },
  };

  return JSON.stringify(bundle, null, 2);
};

const assertRecordArray = (value: unknown, fieldName: string): void => {
  if (!Array.isArray(value)) {
    throw new ValidationError(
      `Backup file is invalid: "${fieldName}" must be a list.`,
      fieldName,
    );
  }
};

/**
 * Parses and validates an offline JSON backup bundle before database restore.
 */
export const parseAndValidateBackupBundle = (
  rawJson: string,
): AluMetricBackupBundle => {
  const trimmed = (rawJson ?? "").trim();
  if (!trimmed) {
    throw new ValidationError("Backup file is empty.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new ValidationError("Backup file is not valid JSON.");
  }

  if (!parsed || typeof parsed !== "object") {
    throw new ValidationError("Backup file structure is invalid.");
  }

  const record = parsed as Record<string, unknown>;
  if (record.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new ValidationError(
      `Unsupported backup schema version: ${String(record.schemaVersion ?? "unknown")}.`,
    );
  }

  if (!record.data || typeof record.data !== "object") {
    throw new ValidationError("Backup file is missing data payload.");
  }

  const data = record.data as Record<string, unknown>;
  if (!data.businessSettings || typeof data.businessSettings !== "object") {
    throw new ValidationError("Backup file is missing business settings.");
  }

  const settings = data.businessSettings as Record<string, unknown>;
  if (
    typeof settings.businessName !== "string" ||
    !settings.businessName.trim()
  ) {
    throw new ValidationError(
      "Backup business settings must include a businessName.",
    );
  }

  assertRecordArray(data.clients, "clients");
  assertRecordArray(data.invoices, "invoices");

  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    appName: "AluMetric",
    exportedAt:
      typeof record.exportedAt === "string"
        ? record.exportedAt
        : new Date().toISOString(),
    data: {
      businessSettings: data.businessSettings as BusinessSettings,
      clients: data.clients as Client[],
      invoices: data.invoices as Invoice[],
      clientPayments: Array.isArray(data.clientPayments)
        ? (data.clientPayments as ClientPayment[])
        : [],
      shopStockPieces: Array.isArray(data.shopStockPieces)
        ? (data.shopStockPieces as ShopStockPiece[])
        : [],
      shopCatalogItems: Array.isArray(data.shopCatalogItems)
        ? (data.shopCatalogItems as ShopCatalogItem[])
        : [],
      quickCalculations: Array.isArray(data.quickCalculations)
        ? (data.quickCalculations as QuickCalculation[])
        : [],
    },
  };
};
