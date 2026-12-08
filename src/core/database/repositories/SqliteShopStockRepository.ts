import {
  CreateShopStockInput,
  DatabaseError,
  IShopStockRepository,
  NotFoundError,
  ShopStockPiece,
  UpdateShopStockInput,
} from "@/core/domain";
import { getDatabase } from "../client";

interface ShopStockRow {
  id: string;
  section_name: string;
  company_name: string;
  finish_color: string;
  length_inches: number;
  quantity: number;
  is_offcut: number;
  source_note: string;
  created_at: string;
  updated_at: string;
}

const mapStockRow = (row: ShopStockRow): ShopStockPiece => ({
  id: row.id,
  sectionName: row.section_name,
  companyName: row.company_name,
  finishColor: row.finish_color,
  lengthInches: Number(row.length_inches),
  quantity: Number(row.quantity),
  isOffcut: row.is_offcut === 1,
  sourceNote: row.source_note,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export class SqliteShopStockRepository implements IShopStockRepository {
  async findAll(): Promise<ShopStockPiece[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<ShopStockRow>(
        `SELECT id, section_name, company_name, finish_color, length_inches,
                quantity, is_offcut, source_note, created_at, updated_at
         FROM shop_stock_pieces
         ORDER BY section_name ASC, length_inches DESC`,
      );
      return rows.map(mapStockRow);
    } catch (error) {
      throw new DatabaseError("Failed to fetch shop stock pieces.", error);
    }
  }

  async findById(id: string): Promise<ShopStockPiece | null> {
    try {
      const db = await getDatabase();
      const row = await db.getFirstAsync<ShopStockRow>(
        `SELECT id, section_name, company_name, finish_color, length_inches,
                quantity, is_offcut, source_note, created_at, updated_at
         FROM shop_stock_pieces
         WHERE id = ?`,
        [id],
      );
      return row ? mapStockRow(row) : null;
    } catch (error) {
      throw new DatabaseError("Failed to fetch shop stock piece.", error);
    }
  }

  async create(
    id: string,
    input: CreateShopStockInput,
    now: string,
  ): Promise<ShopStockPiece> {
    try {
      const db = await getDatabase();
      await db.runAsync(
        `INSERT INTO shop_stock_pieces (
          id, section_name, company_name, finish_color, length_inches,
          quantity, is_offcut, source_note, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          input.sectionName.trim(),
          (input.companyName ?? "Standard").trim() || "Standard",
          (input.finishColor ?? "Anodized").trim() || "Anodized",
          input.lengthInches,
          Math.max(1, Math.round(input.quantity ?? 1)),
          input.isOffcut ? 1 : 0,
          (input.sourceNote ?? "").trim(),
          now,
          now,
        ],
      );
      const created = await this.findById(id);
      if (!created) {
        throw new DatabaseError("Shop stock piece was created but not found.");
      }
      return created;
    } catch (error) {
      if (error instanceof DatabaseError) throw error;
      throw new DatabaseError("Failed to create shop stock piece.", error);
    }
  }

  async update(
    id: string,
    input: UpdateShopStockInput,
    now: string,
  ): Promise<ShopStockPiece> {
    try {
      const existing = await this.findById(id);
      if (!existing) {
        throw new NotFoundError("Shop stock piece not found.");
      }

      const db = await getDatabase();
      await db.runAsync(
        `UPDATE shop_stock_pieces
         SET section_name = ?, company_name = ?, finish_color = ?,
             length_inches = ?, quantity = ?, is_offcut = ?,
             source_note = ?, updated_at = ?
         WHERE id = ?`,
        [
          input.sectionName !== undefined
            ? input.sectionName.trim()
            : existing.sectionName,
          input.companyName !== undefined
            ? input.companyName.trim()
            : existing.companyName,
          input.finishColor !== undefined
            ? input.finishColor.trim()
            : existing.finishColor,
          input.lengthInches !== undefined
            ? input.lengthInches
            : existing.lengthInches,
          input.quantity !== undefined
            ? Math.max(0, Math.round(input.quantity))
            : existing.quantity,
          input.isOffcut !== undefined
            ? input.isOffcut
              ? 1
              : 0
            : existing.isOffcut
              ? 1
              : 0,
          input.sourceNote !== undefined
            ? input.sourceNote.trim()
            : existing.sourceNote,
          now,
          id,
        ],
      );

      const updated = await this.findById(id);
      if (!updated) {
        throw new NotFoundError("Shop stock piece not found.");
      }
      return updated;
    } catch (error) {
      if (error instanceof NotFoundError || error instanceof DatabaseError) {
        throw error;
      }
      throw new DatabaseError("Failed to update shop stock piece.", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        `DELETE FROM shop_stock_pieces WHERE id = ?`,
        [id],
      );
      if (result.changes === 0) {
        throw new NotFoundError("Shop stock piece not found.");
      }
    } catch (error) {
      if (error instanceof NotFoundError) throw error;
      throw new DatabaseError("Failed to delete shop stock piece.", error);
    }
  }
}
