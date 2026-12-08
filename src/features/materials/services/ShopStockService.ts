import {
  CreateShopStockInput,
  IShopStockRepository,
  OffcutSuggestion,
  ShopStockPiece,
  UpdateShopStockInput,
  ValidationError,
} from "@/core/domain";
import { ServiceDeps } from "@/features/clients/services/ClientService";

export class ShopStockService {
  private readonly now: () => string;

  constructor(
    private readonly stockRepo: IShopStockRepository,
    private readonly deps: ServiceDeps,
  ) {
    this.now = deps.now ?? (() => new Date().toISOString());
  }

  async getAll(): Promise<ShopStockPiece[]> {
    return this.stockRepo.findAll();
  }

  async addPiece(input: CreateShopStockInput): Promise<ShopStockPiece> {
    const sectionName = (input.sectionName ?? "").trim();
    if (!sectionName) {
      throw new ValidationError("Section name is required.", "sectionName");
    }
    if (!Number.isFinite(input.lengthInches) || input.lengthInches <= 0) {
      throw new ValidationError(
        "Length in inches must be greater than zero.",
        "lengthInches",
      );
    }

    const quantity = Math.max(1, Math.round(input.quantity ?? 1));
    return this.stockRepo.create(
      this.deps.generateId(),
      {
        ...input,
        sectionName,
        quantity,
      },
      this.now(),
    );
  }

  async updatePiece(
    id: string,
    input: UpdateShopStockInput,
  ): Promise<ShopStockPiece> {
    if (
      input.lengthInches !== undefined &&
      (!Number.isFinite(input.lengthInches) || input.lengthInches <= 0)
    ) {
      throw new ValidationError(
        "Length in inches must be greater than zero.",
        "lengthInches",
      );
    }
    return this.stockRepo.update(id, input, this.now());
  }

  async deletePiece(id: string): Promise<void> {
    return this.stockRepo.delete(id);
  }

  /**
   * Saves reusable offcuts from a bar-nesting plan back into shop inventory,
   * merging quantities when an identical offcut already exists.
   */
  async postOffcuts(
    offcuts: OffcutSuggestion[],
    sourceNote = "Posted from Cut Plan",
  ): Promise<ShopStockPiece[]> {
    const existing = await this.stockRepo.findAll();
    const createdOrUpdated: ShopStockPiece[] = [];
    const timestamp = this.now();

    for (const offcut of offcuts) {
      if (!Number.isFinite(offcut.lengthInches) || offcut.lengthInches <= 0) {
        continue;
      }

      const match = existing.find(
        (piece) =>
          piece.isOffcut &&
          piece.sectionName.toLowerCase() ===
            offcut.sectionName.trim().toLowerCase() &&
          piece.finishColor.toLowerCase() ===
            offcut.finishColor.trim().toLowerCase() &&
          Math.abs(piece.lengthInches - offcut.lengthInches) < 0.01,
      );

      if (match) {
        const updated = await this.stockRepo.update(
          match.id,
          { quantity: match.quantity + 1 },
          timestamp,
        );
        match.quantity = updated.quantity;
        createdOrUpdated.push(updated);
      } else {
        const created = await this.stockRepo.create(
          this.deps.generateId(),
          {
            sectionName: offcut.sectionName,
            finishColor: offcut.finishColor,
            lengthInches: offcut.lengthInches,
            quantity: 1,
            isOffcut: true,
            sourceNote,
          },
          timestamp,
        );
        existing.push(created);
        createdOrUpdated.push(created);
      }
    }

    return createdOrUpdated;
  }
}
