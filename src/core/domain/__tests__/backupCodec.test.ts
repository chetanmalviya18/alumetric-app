import { describe, expect, it } from "vitest";
import {
  BACKUP_SCHEMA_VERSION,
  parseAndValidateBackupBundle,
  serializeBackupBundle,
} from "../backupCodec";
import { ValidationError } from "../errors";
import { BusinessSettings } from "../types";

const sampleSettings: BusinessSettings = {
  businessName: "AluMetric Aluminium",
  address: "Rani, Rajasthan",
  phone: "9784060243",
  email: "",
  gstin: "",
  invoicePrefix: "INV-",
  currency: "INR",
  bankDetails: "",
  darkMode: false,
  quotePrefix: "QT-",
};

describe("backupCodec", () => {
  it("serializes and parses a complete offline backup bundle", () => {
    const raw = serializeBackupBundle(
      {
        businessSettings: sampleSettings,
        clients: [
          {
            id: "c1",
            fullName: "Mohan",
            phoneNo: "9876543210",
            gstin: null,
            createdAt: "2026-12-07T00:00:00.000Z",
            updatedAt: "2026-12-07T00:00:00.000Z",
            deletedAt: null,
          },
        ],
        invoices: [],
        clientPayments: [],
        shopStockPieces: [],
        shopCatalogItems: [],
        quickCalculations: [],
      },
      "2026-12-07T12:00:00.000Z",
    );

    const parsed = parseAndValidateBackupBundle(raw);
    expect(parsed.schemaVersion).toBe(BACKUP_SCHEMA_VERSION);
    expect(parsed.appName).toBe("AluMetric");
    expect(parsed.exportedAt).toBe("2026-12-07T12:00:00.000Z");
    expect(parsed.data.clients).toHaveLength(1);
    expect(parsed.data.businessSettings.businessName).toBe(
      "AluMetric Aluminium",
    );
  });

  it("rejects empty, malformed, or incompatible-version backups", () => {
    expect(() => parseAndValidateBackupBundle("")).toThrow(ValidationError);
    expect(() => parseAndValidateBackupBundle("{bad json")).toThrow(
      "not valid JSON",
    );
    expect(() =>
      parseAndValidateBackupBundle(
        JSON.stringify({ schemaVersion: 99, data: {} }),
      ),
    ).toThrow("Unsupported backup schema version");
    expect(() =>
      parseAndValidateBackupBundle(
        JSON.stringify({
          schemaVersion: 1,
          data: { businessSettings: { businessName: "Test" }, clients: "bad", invoices: [] },
        }),
      ),
    ).toThrow('"clients" must be a list');
  });
});
