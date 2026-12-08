import { ValidationError } from "./errors";
import {
  calculateInvoiceTotals,
  InvoiceCalculationSummary,
} from "./invoiceCalculator";
import { calculateDocumentTotals } from "./quotationMath";
import {
  BusinessSettings,
  CreateClientInput,
  CreateInvoiceInput,
  InvoiceItemInput,
  UpdateClientInput,
} from "./types";

const GSTIN_PATTERN = /^[0-9A-Z]{15}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PREFIX_PATTERN = /^[A-Za-z0-9\-/]{1,10}$/;

/**
 * Normalizes an optional phone number to null when blank, or validates digit count.
 */
export const normalizeOptionalPhone = (
  phoneNo?: string | null,
): string | null => {
  const trimmed = (phoneNo ?? "").trim();
  if (!trimmed) {
    return null;
  }

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10) {
    throw new ValidationError(
      "Phone number must contain at least 10 digits.",
      "phoneNo",
    );
  }
  if (digits.length > 15) {
    throw new ValidationError(
      "Phone number cannot exceed 15 digits.",
      "phoneNo",
    );
  }

  return trimmed;
};

/**
 * Normalizes an optional GSTIN to uppercase or null when blank.
 */
export const normalizeOptionalGstin = (
  gstin?: string | null,
): string | null => {
  const trimmed = (gstin ?? "").trim().toUpperCase();
  if (!trimmed) {
    return null;
  }

  if (!GSTIN_PATTERN.test(trimmed)) {
    throw new ValidationError(
      "GSTIN must be exactly 15 alphanumeric characters.",
      "gstin",
    );
  }

  return trimmed;
};

export interface ValidatedClientData {
  fullName: string;
  phoneNo: string | null;
  gstin: string | null;
}

/**
 * Validates and normalizes client creation input.
 */
export const validateCreateClientInput = (
  input: CreateClientInput,
): ValidatedClientData => {
  const fullName = (input.fullName ?? "").trim();
  if (fullName.length < 2) {
    throw new ValidationError(
      "Client name must be at least 2 characters long.",
      "fullName",
    );
  }

  return {
    fullName,
    phoneNo: normalizeOptionalPhone(input.phoneNo),
    gstin: normalizeOptionalGstin(input.gstin),
  };
};

/**
 * Validates and normalizes partial client update input.
 */
export const validateUpdateClientInput = (
  input: UpdateClientInput,
): Partial<ValidatedClientData> => {
  const result: Partial<ValidatedClientData> = {};

  if (input.fullName !== undefined) {
    const fullName = input.fullName.trim();
    if (fullName.length < 2) {
      throw new ValidationError(
        "Client name must be at least 2 characters long.",
        "fullName",
      );
    }
    result.fullName = fullName;
  }

  if (input.phoneNo !== undefined) {
    result.phoneNo = normalizeOptionalPhone(input.phoneNo);
  }

  if (input.gstin !== undefined) {
    result.gstin = normalizeOptionalGstin(input.gstin);
  }

  if (Object.keys(result).length === 0) {
    throw new ValidationError("At least one field must be provided to update.");
  }

  return result;
};

export interface ValidatedInvoiceData extends InvoiceCalculationSummary {
  clientId: string;
  clientAddress: string;
}

const validatePositiveNumber = (
  value: number,
  fieldLabel: string,
  fieldName: string,
): number => {
  if (!Number.isFinite(value) || value <= 0) {
    throw new ValidationError(
      `${fieldLabel} must be greater than zero.`,
      fieldName,
    );
  }
  return value;
};

/**
 * Validates invoice input, line items, and deduction invariants.
 */
export const validateCreateInvoiceInput = (
  input: CreateInvoiceInput,
): ValidatedInvoiceData => {
  const clientId = (input.clientId ?? "").trim();
  if (!clientId) {
    throw new ValidationError("Please select a client.", "clientId");
  }

  const clientAddress = (input.clientAddress ?? "").trim();
  if (!clientAddress) {
    throw new ValidationError(
      "Site or billing address is required.",
      "clientAddress",
    );
  }

  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new ValidationError(
      "Invoice must include at least one item.",
      "items",
    );
  }

  const normalizedItems: InvoiceItemInput[] = input.items.map((item, idx) => {
    const row = idx + 1;
    const name = (item.name ?? "").trim();
    if (!name) {
      throw new ValidationError(
        `Item #${row} particular name is required.`,
        "items",
      );
    }

    let normalizedSpec = item.spec ?? null;
    if (normalizedSpec) {
      const screwCount = normalizedSpec.hardware?.screwCount ?? 0;
      if (!Number.isFinite(screwCount) || screwCount < 0) {
        throw new ValidationError(
          `Item #${row} screw count cannot be negative.`,
          "items",
        );
      }
      normalizedSpec = {
        itemType: (normalizedSpec.itemType ?? "").trim(),
        category: (normalizedSpec.category ?? "").trim(),
        color: (normalizedSpec.color ?? "").trim(),
        pipeDetail: (normalizedSpec.pipeDetail ?? "").trim(),
        floorLocation: (normalizedSpec.floorLocation ?? "").trim(),
        roomLocation: (normalizedSpec.roomLocation ?? "").trim(),
        ...(normalizedSpec.typologySlug
          ? { typologySlug: normalizedSpec.typologySlug.trim() }
          : {}),
        ...(normalizedSpec.glassType?.trim()
          ? { glassType: normalizedSpec.glassType.trim() }
          : {}),
        ...(normalizedSpec.includeGrill !== undefined
          ? { includeGrill: Boolean(normalizedSpec.includeGrill) }
          : {}),
        hardware: {
          bearing: (normalizedSpec.hardware?.bearing ?? "None").trim(),
          lock: (normalizedSpec.hardware?.lock ?? "None").trim(),
          woolPile: Boolean(normalizedSpec.hardware?.woolPile),
          screwCount: Math.floor(screwCount),
          gasket: normalizedSpec.hardware?.gasket ?? "None",
        },
      };
    }

    return {
      name,
      length: validatePositiveNumber(
        item.length,
        `Item #${row} length`,
        "items",
      ),
      width: validatePositiveNumber(item.width, `Item #${row} width`, "items"),
      rate: validatePositiveNumber(item.rate, `Item #${row} rate`, "items"),
      quantity: validatePositiveNumber(
        item.quantity,
        `Item #${row} quantity`,
        "items",
      ),
      ...(item.billableSqft !== undefined &&
      Number.isFinite(item.billableSqft) &&
      item.billableSqft > 0
        ? { billableSqft: item.billableSqft }
        : {}),
      spec: normalizedSpec,
    };
  });

  const discount = input.discount ?? 0;
  if (!Number.isFinite(discount) || discount < 0) {
    throw new ValidationError("Discount cannot be negative.", "discount");
  }

  const advancePayment = input.advancePayment ?? 0;
  if (!Number.isFinite(advancePayment) || advancePayment < 0) {
    throw new ValidationError(
      "Advance payment cannot be negative.",
      "advancePayment",
    );
  }

  const summary = calculateInvoiceTotals(
    normalizedItems,
    discount,
    advancePayment,
  );
  const hasDocAdjustments =
    (input.extraCharges && input.extraCharges.length > 0) ||
    (input.gstMode !== undefined && input.gstMode !== "NONE");

  if (hasDocAdjustments) {
    const docSummary = calculateDocumentTotals(normalizedItems, {
      discount,
      advancePayment,
      extraCharges: input.extraCharges,
      gstMode: input.gstMode,
      gstRate: input.gstRate,
    });
    if (docSummary.balanceDue < 0) {
      throw new ValidationError(
        "Discount and advance payment cannot exceed the total payable.",
        "discount",
      );
    }
  } else if (summary.grandTotal < 0) {
    throw new ValidationError(
      "Discount and advance payment cannot exceed the subtotal.",
      "discount",
    );
  }

  return {
    clientId,
    clientAddress,
    ...summary,
  };
};

/**
 * Validates and normalizes persisted business settings.
 */
export const validateBusinessSettingsInput = (
  input: BusinessSettings,
): BusinessSettings => {
  const businessName = (input.businessName ?? "").trim();
  if (!businessName) {
    throw new ValidationError("Business name is required.", "businessName");
  }

  const email = (input.email ?? "").trim();
  if (email && !EMAIL_PATTERN.test(email)) {
    throw new ValidationError("Please enter a valid email address.", "email");
  }

  const normalizedGstin = normalizeOptionalGstin(input.gstin) ?? "";

  const invoicePrefix = (input.invoicePrefix ?? "").trim().toUpperCase();
  if (!PREFIX_PATTERN.test(invoicePrefix)) {
    throw new ValidationError(
      "Invoice prefix must be 1-10 letters, numbers, '-' or '/'.",
      "invoicePrefix",
    );
  }

  let quotePrefix: string | undefined;
  if (input.quotePrefix !== undefined) {
    const normalizedQuotePrefix = input.quotePrefix.trim().toUpperCase();
    if (!PREFIX_PATTERN.test(normalizedQuotePrefix)) {
      throw new ValidationError(
        "Quotation prefix must be 1-10 letters, numbers, '-' or '/'.",
        "quotePrefix",
      );
    }
    quotePrefix = normalizedQuotePrefix;
  }

  return {
    businessName,
    address: (input.address ?? "").trim(),
    phone: (input.phone ?? "").trim(),
    email,
    gstin: normalizedGstin,
    invoicePrefix,
    currency: "INR",
    bankDetails: (input.bankDetails ?? "").trim(),
    darkMode: Boolean(input.darkMode),
    ...(input.dimensionUnit !== undefined
      ? { dimensionUnit: input.dimensionUnit }
      : {}),
    ...(input.squareUpStepInches !== undefined
      ? {
          squareUpStepInches: Math.max(
            0,
            Math.round(input.squareUpStepInches),
          ),
        }
      : {}),
    ...(input.minBillableSqft !== undefined
      ? { minBillableSqft: Math.max(0, input.minBillableSqft) }
      : {}),
    ...(input.defaultStockLengthFt !== undefined
      ? {
          defaultStockLengthFt:
            input.defaultStockLengthFt > 0 ? input.defaultStockLengthFt : 16,
        }
      : {}),
    ...(input.sawKerfMm !== undefined
      ? { sawKerfMm: Math.max(0, input.sawKerfMm) }
      : {}),
    ...(input.gstMode !== undefined ? { gstMode: input.gstMode } : {}),
    ...(input.gstRate !== undefined
      ? { gstRate: Math.max(0, input.gstRate) }
      : {}),
    ...(quotePrefix !== undefined ? { quotePrefix } : {}),
    ...(input.defaultTerms !== undefined
      ? { defaultTerms: input.defaultTerms.trim() }
      : {}),
    ...(input.appLockEnabled !== undefined
      ? { appLockEnabled: Boolean(input.appLockEnabled) }
      : {}),
    ...(input.defaultRatePerSqft !== undefined
      ? {
          defaultRatePerSqft:
            Number.isFinite(input.defaultRatePerSqft) &&
            input.defaultRatePerSqft > 0
              ? Math.round(input.defaultRatePerSqft * 100) / 100
              : 0,
        }
      : {}),
    ...(input.defaultRatesByType !== undefined
      ? {
          defaultRatesByType: Object.fromEntries(
            Object.entries(input.defaultRatesByType)
              .map(([key, val]) => [key.trim(), Number(val)] as const)
              .filter(
                ([key, val]) =>
                  key.length > 0 && Number.isFinite(val) && val > 0,
              )
              .map(([key, val]) => [key, Math.round(val * 100) / 100]),
          ),
        }
      : {}),
    ...(input.customPresets !== undefined
      ? { customPresets: input.customPresets }
      : {}),
  };
};
