import {
  ICatalogRepository,
  ShopCatalogItem,
  ShopCatalogKind,
  TypologyInsetRule,
  UpsertShopCatalogInput,
  ValidationError,
} from "@/core/domain";
import { ServiceDeps } from "@/features/clients/services/ClientService";

export class CatalogService {
  private readonly now: () => string;

  constructor(
    private readonly catalogRepo: ICatalogRepository,
    private readonly deps: ServiceDeps,
  ) {
    this.now = deps.now ?? (() => new Date().toISOString());
  }

  async getAll(): Promise<ShopCatalogItem[]> {
    return this.catalogRepo.findAll();
  }

  async getByKind(kind: ShopCatalogKind): Promise<ShopCatalogItem[]> {
    return this.catalogRepo.findByKind(kind);
  }

  async getInsetOverrides(): Promise<
    Record<string, Partial<TypologyInsetRule>>
  > {
    const items = await this.catalogRepo.findByKind("INSET");
    const map: Record<string, Partial<TypologyInsetRule>> = {};
    for (const item of items) {
      try {
        map[item.slug] = JSON.parse(
          item.configJson,
        ) as Partial<TypologyInsetRule>;
      } catch {
        // Ignore malformed custom inset JSON
      }
    }
    return map;
  }

  async saveCustomItem(
    input: UpsertShopCatalogInput,
  ): Promise<ShopCatalogItem> {
    const name = (input.name ?? "").trim();
    if (!name) {
      throw new ValidationError("Catalog item name is required.", "name");
    }
    const slug = (input.slug ?? "").trim() || name.toLowerCase().replace(/[^a-z0-9]+/g, "_");

    return this.catalogRepo.upsert(
      this.deps.generateId(),
      {
        ...input,
        name,
        slug,
        isCustom: input.isCustom ?? true,
      },
      this.now(),
    );
  }

  async deleteCustomItem(id: string): Promise<void> {
    return this.catalogRepo.delete(id);
  }
}
