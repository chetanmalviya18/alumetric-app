import {
  DatabaseError,
  IQuickCalcRepository,
  NotFoundError,
  PersistQuickCalcRecord,
  QuickCalculation,
} from "@/core/domain";
import { getDatabase } from "../client";

interface QuickCalcRow {
  id: string;
  title: string;
  typology_slug: string;
  width_inches: number;
  height_inches: number;
  quantity: number;
  config_json: string;
  created_at: string;
}

const mapQuickCalcRow = (row: QuickCalcRow): QuickCalculation => ({
  id: row.id,
  title: row.title,
  typologySlug: row.typology_slug,
  widthInches: Number(row.width_inches),
  heightInches: Number(row.height_inches),
  quantity: Number(row.quantity),
  configJson: row.config_json,
  createdAt: row.created_at,
});

export class SqliteQuickCalcRepository implements IQuickCalcRepository {
  async findAll(): Promise<QuickCalculation[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<QuickCalcRow>(
        `SELECT id, title, typology_slug, width_inches, height_inches,
                quantity, config_json, created_at
         FROM quick_calculations
         ORDER BY created_at DESC`,
      );
      return rows.map(mapQuickCalcRow);
    } catch (error) {
      throw new DatabaseError("Failed to fetch saved calculations.", error);
    }
  }

  async save(record: PersistQuickCalcRecord): Promise<QuickCalculation> {
    try {
      const db = await getDatabase();
      await db.runAsync(
        `INSERT INTO quick_calculations (
          id, title, typology_slug, width_inches, height_inches,
          quantity, config_json, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          record.id,
          record.title.trim(),
          record.typologySlug,
          record.widthInches,
          record.heightInches,
          record.quantity,
          record.configJson,
          record.now,
        ],
      );

      return {
        id: record.id,
        title: record.title.trim(),
        typologySlug: record.typologySlug,
        widthInches: record.widthInches,
        heightInches: record.heightInches,
        quantity: record.quantity,
        configJson: record.configJson,
        createdAt: record.now,
      };
    } catch (error) {
      throw new DatabaseError("Failed to save calculation.", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        `DELETE FROM quick_calculations WHERE id = ?`,
        [id],
      );
      if (result.changes === 0) {
        throw new NotFoundError("Saved calculation not found.");
      }
    } catch (error) {
      if (error instanceof NotFoundError) throw error;
      throw new DatabaseError("Failed to delete calculation.", error);
    }
  }
}
