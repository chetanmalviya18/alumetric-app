import {
  Client,
  DashboardAggregates,
  DatabaseError,
  DocumentType,
  ExtraChargeLine,
  GstMode,
  IInvoiceRepository,
  Invoice,
  InvoiceItem,
  InvoiceItemSpecification,
  InvoiceStatus,
  NotFoundError,
  PersistInvoiceRecord,
} from "@/core/domain";
import { getDatabase } from "../client";
import { SQLiteExecutor } from "../migrations";

interface InvoiceWithClientRow {
  id: string;
  invoice_no: string;
  doc_type: string | null;
  status: InvoiceStatus;
  client_address: string;
  discount: number;
  advance_payment: number;
  subtotal: number;
  grand_total: number;
  gst_mode: string | null;
  gst_rate: number | null;
  gst_amount: number | null;
  extra_charges_json: string | null;
  terms_text: string | null;
  converted_from_quote_id: string | null;
  client_id: string;
  created_at: string;
  updated_at: string;
  c_id: string | null;
  c_full_name: string | null;
  c_phone_no: string | null;
  c_gstin: string | null;
  c_created_at: string | null;
  c_updated_at: string | null;
  c_deleted_at: string | null;
}

interface InvoiceItemRow {
  id: string;
  invoice_id: string;
  name: string;
  length: number;
  width: number;
  rate: number;
  quantity: number;
  total_sqft: number;
  total: number;
  spec_json: string | null;
}

interface AggregateRow {
  paid_total: number;
  unpaid_total: number;
  paid_count: number;
  unpaid_count: number;
}

const mapJoinedClient = (row: InvoiceWithClientRow): Client | undefined => {
  if (!row.c_id || !row.c_full_name) {
    return undefined;
  }
  return {
    id: row.c_id,
    fullName: row.c_full_name,
    phoneNo: row.c_phone_no,
    gstin: row.c_gstin,
    createdAt: row.c_created_at ?? row.created_at,
    updatedAt: row.c_updated_at ?? row.updated_at,
    deletedAt: row.c_deleted_at,
  };
};

const parseJsonSafe = <T>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const mapInvoiceRow = (
  row: InvoiceWithClientRow,
  items?: InvoiceItem[],
): Invoice => ({
  id: row.id,
  invoiceNo: row.invoice_no,
  docType: (row.doc_type as DocumentType | null) ?? "INVOICE",
  status: row.status,
  clientAddress: row.client_address,
  discount: Number(row.discount),
  advancePayment: Number(row.advance_payment),
  subtotal: Number(row.subtotal),
  grandTotal: Number(row.grand_total),
  gstMode: (row.gst_mode as GstMode | null) ?? "NONE",
  gstRate: Number(row.gst_rate ?? 0),
  gstAmount: Number(row.gst_amount ?? 0),
  extraCharges: parseJsonSafe<ExtraChargeLine[]>(row.extra_charges_json, []),
  termsText: row.terms_text ?? "",
  convertedFromQuoteId: row.converted_from_quote_id ?? null,
  clientId: row.client_id,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  client: mapJoinedClient(row),
  items,
});

const mapInvoiceItemRow = (row: InvoiceItemRow): InvoiceItem => ({
  id: row.id,
  invoiceId: row.invoice_id,
  name: row.name,
  length: Number(row.length),
  width: Number(row.width),
  rate: Number(row.rate),
  quantity: Number(row.quantity),
  totalSqft: Number(row.total_sqft),
  total: Number(row.total),
  spec: parseJsonSafe<InvoiceItemSpecification | null>(row.spec_json, null),
});

const generateNextInvoiceNo = async (
  txn: SQLiteExecutor,
  prefix: string,
): Promise<string> => {
  await txn.runAsync(
    `INSERT OR IGNORE INTO invoice_sequences (prefix, last_number) VALUES (?, 0)`,
    [prefix],
  );

  // Advance sequence until an unused invoice_no is produced.
  for (;;) {
    await txn.runAsync(
      `UPDATE invoice_sequences SET last_number = last_number + 1 WHERE prefix = ?`,
      [prefix],
    );
    const seqRow = await txn.getFirstAsync<{ last_number: number }>(
      `SELECT last_number FROM invoice_sequences WHERE prefix = ?`,
      [prefix],
    );
    const seq = seqRow?.last_number ?? 1;
    const candidate = `${prefix}${String(seq).padStart(4, "0")}`;

    const existing = await txn.getFirstAsync<{ id: string }>(
      `SELECT id FROM invoices WHERE invoice_no = ? LIMIT 1`,
      [candidate],
    );
    if (!existing) {
      return candidate;
    }
  }
};

export class SqliteInvoiceRepository implements IInvoiceRepository {
  async findAll(): Promise<Invoice[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<InvoiceWithClientRow>(
        `SELECT
           i.id, i.invoice_no, i.doc_type, i.status, i.client_address,
           i.discount, i.advance_payment, i.subtotal, i.grand_total,
           i.gst_mode, i.gst_rate, i.gst_amount, i.extra_charges_json,
           i.terms_text, i.converted_from_quote_id,
           i.client_id, i.created_at, i.updated_at,
           c.id AS c_id, c.full_name AS c_full_name, c.phone_no AS c_phone_no,
           c.gstin AS c_gstin, c.created_at AS c_created_at,
           c.updated_at AS c_updated_at, c.deleted_at AS c_deleted_at
         FROM invoices i
         LEFT JOIN clients c ON c.id = i.client_id
         ORDER BY i.created_at DESC`,
      );
      return rows.map((row) => mapInvoiceRow(row));
    } catch (error) {
      throw new DatabaseError("Failed to fetch invoices.", error);
    }
  }

  async findById(id: string): Promise<Invoice | null> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<InvoiceWithClientRow>(
        `SELECT
           i.id, i.invoice_no, i.doc_type, i.status, i.client_address,
           i.discount, i.advance_payment, i.subtotal, i.grand_total,
           i.gst_mode, i.gst_rate, i.gst_amount, i.extra_charges_json,
           i.terms_text, i.converted_from_quote_id,
           i.client_id, i.created_at, i.updated_at,
           c.id AS c_id, c.full_name AS c_full_name, c.phone_no AS c_phone_no,
           c.gstin AS c_gstin, c.created_at AS c_created_at,
           c.updated_at AS c_updated_at, c.deleted_at AS c_deleted_at
         FROM invoices i
         LEFT JOIN clients c ON c.id = i.client_id
         WHERE i.id = ?`,
        [id],
      );

      if (!row) {
        return null;
      }

      const itemRows = await db.getAllAsync<InvoiceItemRow>(
        `SELECT id, invoice_id, name, length, width, rate, quantity, total_sqft, total, spec_json
         FROM invoice_items
         WHERE invoice_id = ?
         ORDER BY rowid ASC`,
        [id],
      );

      return mapInvoiceRow(row, itemRows.map(mapInvoiceItemRow));
    } catch (error) {
      throw new DatabaseError("Failed to fetch invoice details.", error);
    }
  }

  async createWithItems(record: PersistInvoiceRecord): Promise<Invoice> {
    try {
      const db = await getDatabase();

      await db.withExclusiveTransactionAsync(async (txn) => {
        const invoiceNo = await generateNextInvoiceNo(txn, record.prefix);

        await txn.runAsync(
          `INSERT INTO invoices (
            id, invoice_no, doc_type, status, client_address, discount, advance_payment,
            subtotal, grand_total, gst_mode, gst_rate, gst_amount, extra_charges_json,
            terms_text, converted_from_quote_id, client_id, created_at, updated_at
          ) VALUES (?, ?, ?, 'UNPAID', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            record.id,
            invoiceNo,
            record.docType ?? "INVOICE",
            record.clientAddress,
            record.discount,
            record.advancePayment,
            record.subtotal,
            record.grandTotal,
            record.gstMode ?? "NONE",
            record.gstRate ?? 0,
            record.gstAmount ?? 0,
            record.extraCharges && record.extraCharges.length > 0
              ? JSON.stringify(record.extraCharges)
              : null,
            record.termsText ?? "",
            record.convertedFromQuoteId ?? null,
            record.clientId,
            record.now,
            record.now,
          ],
        );

        for (const item of record.items) {
          await txn.runAsync(
            `INSERT INTO invoice_items (
              id, invoice_id, name, length, width, rate, quantity, total_sqft, total, spec_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              item.id,
              record.id,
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
      });

      const created = await this.findById(record.id);
      if (!created) {
        throw new DatabaseError("Invoice was created but could not be loaded.");
      }
      return created;
    } catch (error) {
      if (error instanceof DatabaseError) {
        throw error;
      }
      throw new DatabaseError("Failed to create invoice.", error);
    }
  }

  async updateStatus(
    id: string,
    status: InvoiceStatus,
    now: string,
  ): Promise<Invoice> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        `UPDATE invoices SET status = ?, updated_at = ? WHERE id = ?`,
        [status, now, id],
      );

      if (result.changes === 0) {
        throw new NotFoundError("Invoice not found.");
      }

      const updated = await this.findById(id);
      if (!updated) {
        throw new NotFoundError("Invoice not found.");
      }
      return updated;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError("Failed to update invoice status.", error);
    }
  }

  async getDashboardAggregates(): Promise<DashboardAggregates> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<AggregateRow>(
        `SELECT
           COALESCE(SUM(CASE WHEN status = 'PAID' THEN grand_total ELSE 0 END), 0) AS paid_total,
           COALESCE(SUM(CASE WHEN status = 'UNPAID' THEN grand_total ELSE 0 END), 0) AS unpaid_total,
           COALESCE(SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END), 0) AS paid_count,
           COALESCE(SUM(CASE WHEN status = 'UNPAID' THEN 1 ELSE 0 END), 0) AS unpaid_count
         FROM invoices
         WHERE doc_type = 'INVOICE'`,
      );

      return {
        paidTotal: Number(row?.paid_total ?? 0),
        unpaidTotal: Number(row?.unpaid_total ?? 0),
        paidCount: Number(row?.paid_count ?? 0),
        unpaidCount: Number(row?.unpaid_count ?? 0),
      };
    } catch (error) {
      throw new DatabaseError("Failed to compute dashboard statistics.", error);
    }
  }
}
