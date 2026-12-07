import {
  Client,
  DatabaseError,
  IClientRepository,
  NotFoundError,
  PersistClientRecord,
  UpdateClientRecord,
} from "@/core/domain";
import { getDatabase } from "../client";

interface ClientRow {
  id: string;
  full_name: string;
  phone_no: string | null;
  gstin: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

const mapClientRow = (row: ClientRow): Client => ({
  id: row.id,
  fullName: row.full_name,
  phoneNo: row.phone_no,
  gstin: row.gstin,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

export class SqliteClientRepository implements IClientRepository {
  async findAllActive(): Promise<Client[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<ClientRow>(
        `SELECT id, full_name, phone_no, gstin, created_at, updated_at, deleted_at
         FROM clients
         WHERE deleted_at IS NULL
         ORDER BY created_at DESC`,
      );
      return rows.map(mapClientRow);
    } catch (error) {
      throw new DatabaseError("Failed to fetch clients.", error);
    }
  }

  async findById(id: string): Promise<Client | null> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<ClientRow>(
        `SELECT id, full_name, phone_no, gstin, created_at, updated_at, deleted_at
         FROM clients
         WHERE id = ?`,
        [id],
      );
      return row ? mapClientRow(row) : null;
    } catch (error) {
      throw new DatabaseError("Failed to fetch client.", error);
    }
  }

  async findActiveByPhone(
    phoneNo: string,
    excludeId?: string,
  ): Promise<Client | null> {
    try {
      const db = await getDatabase();
      const row = excludeId
        ? await db.getFirstAsync<ClientRow>(
            `SELECT id, full_name, phone_no, gstin, created_at, updated_at, deleted_at
             FROM clients
             WHERE phone_no = ? AND deleted_at IS NULL AND id != ?
             LIMIT 1`,
            [phoneNo, excludeId],
          )
        : await db.getFirstAsync<ClientRow>(
            `SELECT id, full_name, phone_no, gstin, created_at, updated_at, deleted_at
             FROM clients
             WHERE phone_no = ? AND deleted_at IS NULL
             LIMIT 1`,
            [phoneNo],
          );
      return row ? mapClientRow(row) : null;
    } catch (error) {
      throw new DatabaseError("Failed to check client phone uniqueness.", error);
    }
  }

  async create(record: PersistClientRecord): Promise<Client> {
    try {
      const db = await getDatabase();
      await db.runAsync(
        `INSERT INTO clients (id, full_name, phone_no, gstin, created_at, updated_at, deleted_at)
         VALUES (?, ?, ?, ?, ?, ?, NULL)`,
        [
          record.id,
          record.fullName,
          record.phoneNo,
          record.gstin,
          record.now,
          record.now,
        ],
      );

      return {
        id: record.id,
        fullName: record.fullName,
        phoneNo: record.phoneNo,
        gstin: record.gstin,
        createdAt: record.now,
        updatedAt: record.now,
        deletedAt: null,
      };
    } catch (error) {
      throw new DatabaseError("Failed to create client.", error);
    }
  }

  async update(id: string, record: UpdateClientRecord): Promise<Client> {
    try {
      const db = await getDatabase();
      const setClauses: string[] = [];
      const params: Array<string | null> = [];

      if (record.fullName !== undefined) {
        setClauses.push("full_name = ?");
        params.push(record.fullName);
      }
      if (record.phoneNo !== undefined) {
        setClauses.push("phone_no = ?");
        params.push(record.phoneNo);
      }
      if (record.gstin !== undefined) {
        setClauses.push("gstin = ?");
        params.push(record.gstin);
      }

      setClauses.push("updated_at = ?");
      params.push(record.now);
      params.push(id);

      const result = await db.runAsync(
        `UPDATE clients
         SET ${setClauses.join(", ")}
         WHERE id = ? AND deleted_at IS NULL`,
        params,
      );

      if (result.changes === 0) {
        throw new NotFoundError("Client not found.");
      }

      const updated = await this.findById(id);
      if (!updated) {
        throw new NotFoundError("Client not found.");
      }
      return updated;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError("Failed to update client.", error);
    }
  }

  async softDelete(id: string, now: string): Promise<void> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        `UPDATE clients
         SET deleted_at = ?, updated_at = ?
         WHERE id = ? AND deleted_at IS NULL`,
        [now, now, id],
      );

      if (result.changes === 0) {
        throw new NotFoundError("Client not found.");
      }
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError("Failed to delete client.", error);
    }
  }
}
