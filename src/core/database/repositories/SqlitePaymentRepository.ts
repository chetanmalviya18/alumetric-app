import {
  ClientPayment,
  DatabaseError,
  IPaymentRepository,
  NotFoundError,
  PaymentMethod,
  PersistPaymentRecord,
} from "@/core/domain";
import { getDatabase } from "../client";

interface PaymentRow {
  id: string;
  client_id: string;
  invoice_id: string | null;
  amount: number;
  payment_date: string;
  method: PaymentMethod;
  note: string;
  created_at: string;
}

const mapPaymentRow = (row: PaymentRow): ClientPayment => ({
  id: row.id,
  clientId: row.client_id,
  invoiceId: row.invoice_id,
  amount: Number(row.amount),
  paymentDate: row.payment_date,
  method: row.method,
  note: row.note,
  createdAt: row.created_at,
});

export class SqlitePaymentRepository implements IPaymentRepository {
  async findByClientId(clientId: string): Promise<ClientPayment[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<PaymentRow>(
        `SELECT id, client_id, invoice_id, amount, payment_date, method, note, created_at
         FROM client_payments
         WHERE client_id = ?
         ORDER BY payment_date DESC, created_at DESC`,
        [clientId],
      );
      return rows.map(mapPaymentRow);
    } catch (error) {
      throw new DatabaseError("Failed to fetch client payments.", error);
    }
  }

  async findByInvoiceId(invoiceId: string): Promise<ClientPayment[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<PaymentRow>(
        `SELECT id, client_id, invoice_id, amount, payment_date, method, note, created_at
         FROM client_payments
         WHERE invoice_id = ?
         ORDER BY payment_date DESC, created_at DESC`,
        [invoiceId],
      );
      return rows.map(mapPaymentRow);
    } catch (error) {
      throw new DatabaseError("Failed to fetch invoice payments.", error);
    }
  }

  async findAll(): Promise<ClientPayment[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<PaymentRow>(
        `SELECT id, client_id, invoice_id, amount, payment_date, method, note, created_at
         FROM client_payments
         ORDER BY payment_date DESC, created_at DESC`,
      );
      return rows.map(mapPaymentRow);
    } catch (error) {
      throw new DatabaseError("Failed to fetch all payments.", error);
    }
  }

  async create(record: PersistPaymentRecord): Promise<ClientPayment> {
    try {
      const db = await getDatabase();
      await db.runAsync(
        `INSERT INTO client_payments (
          id, client_id, invoice_id, amount, payment_date, method, note, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          record.id,
          record.clientId,
          record.invoiceId,
          record.amount,
          record.paymentDate,
          record.method,
          record.note,
          record.now,
        ],
      );

      return {
        id: record.id,
        clientId: record.clientId,
        invoiceId: record.invoiceId,
        amount: record.amount,
        paymentDate: record.paymentDate,
        method: record.method,
        note: record.note,
        createdAt: record.now,
      };
    } catch (error) {
      throw new DatabaseError("Failed to record payment.", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        `DELETE FROM client_payments WHERE id = ?`,
        [id],
      );
      if (result.changes === 0) {
        throw new NotFoundError("Payment record not found.");
      }
    } catch (error) {
      if (error instanceof NotFoundError) throw error;
      throw new DatabaseError("Failed to delete payment record.", error);
    }
  }
}
