import {
  DatabaseError,
  ICatalogRepository,
  NotFoundError,
  ShopCatalogItem,
  ShopCatalogKind,
  UpsertShopCatalogInput,
} from "@/core/domain";
import { getDatabase } from "../client";

interface CatalogRow {
  id: string;
  kind: ShopCatalogKind;
  slug: string;
  name: string;
  parent_slug: string | null;
  config_json: string;
  is_custom: number;
  created_at: string;
  updated_at: string;
}

const mapCatalogRow = (row: CatalogRow): ShopCatalogItem => ({
  id: row.id,
  kind: row.kind,
  slug: row.slug,
  name: row.name,
  parentSlug: row.parent_slug,
  configJson: row.config_json,
  isCustom: row.is_custom === 1,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export class SqliteCatalogRepository implements ICatalogRepository {
  async findByKind(kind: ShopCatalogKind): Promise<ShopCatalogItem[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<CatalogRow>(
        `SELECT id, kind, slug, name, parent_slug, config_json, is_custom, created_at, updated_at
         FROM shop_catalog_items
         WHERE kind = ?
         ORDER BY name ASC`,
        [kind],
      );
      return rows.map(mapCatalogRow);
    } catch (error) {
      throw new DatabaseError("Failed to fetch catalog items.", error);
    }
  }

  async findAll(): Promise<ShopCatalogItem[]> {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<CatalogRow>(
        `SELECT id, kind, slug, name, parent_slug, config_json, is_custom, created_at, updated_at
         FROM shop_catalog_items
         ORDER BY kind ASC, name ASC`,
      );
      return rows.map(mapCatalogRow);
    } catch (error) {
      throw new DatabaseError("Failed to fetch all catalog items.", error);
    }
  }

  async upsert(
    id: string,
    input: UpsertShopCatalogInput,
    now: string,
  ): Promise<ShopCatalogItem> {
    try {
      const db = await getDatabase();
      const recordId = input.id ?? id;
      await db.runAsync(
        `INSERT INTO shop_catalog_items (
          id, kind, slug, name, parent_slug, config_json, is_custom, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(kind, slug) DO UPDATE SET
          name = excluded.name,
          parent_slug = excluded.parent_slug,
          config_json = excluded.config_json,
          is_custom = excluded.is_custom,
          updated_at = excluded.updated_at`,
        [
          recordId,
          input.kind,
          input.slug.trim(),
          input.name.trim(),
          input.parentSlug ?? null,
          input.configJson ?? "{}",
          input.isCustom === false ? 0 : 1,
          now,
          now,
        ],
      );

      const saved = await db.getFirstAsync<CatalogRow>(
        `SELECT id, kind, slug, name, parent_slug, config_json, is_custom, created_at, updated_at
         FROM shop_catalog_items
         WHERE kind = ? AND slug = ?`,
        [input.kind, input.slug.trim()],
      );
      if (!saved) {
        throw new DatabaseError("Catalog item was saved but not found.");
      }
      return mapCatalogRow(saved);
    } catch (error) {
      if (error instanceof DatabaseError) throw error;
      throw new DatabaseError("Failed to save catalog item.", error);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const db = await getDatabase();
      const result = await db.runAsync(
        `DELETE FROM shop_catalog_items WHERE id = ?`,
        [id],
      );
      if (result.changes === 0) {
        throw new NotFoundError("Catalog item not found.");
      }
    } catch (error) {
      if (error instanceof NotFoundError) throw error;
      throw new DatabaseError("Failed to delete catalog item.", error);
    }
  }
}
