import {
  AcpSheetPlan,
  CutListInput,
  generateItemCutList,
  IQuickCalcRepository,
  ISettingsRepository,
  ItemCutListResult,
  JaliRollPlan,
  optimizeAcpSheetLayout,
  optimizeBarNesting,
  optimizeJaliRollLayout,
  QuickCalculation,
  SaveQuickCalculationInput,
  SectionNestingSummary,
  ValidationError,
} from "@/core/domain";
import { ServiceDeps } from "@/features/clients/services/ClientService";
import { CatalogService } from "@/features/materials/services/CatalogService";

export interface QuickCalculationOutput {
  cutList: ItemCutListResult;
  barPlans: SectionNestingSummary[];
  acpPlan: AcpSheetPlan;
  jaliPlan: JaliRollPlan;
}

export class QuickCalculatorService {
  private readonly now: () => string;

  constructor(
    private readonly quickCalcRepo: IQuickCalcRepository,
    private readonly settingsRepo: ISettingsRepository,
    private readonly catalogService: CatalogService,
    private readonly deps: ServiceDeps,
  ) {
    this.now = deps.now ?? (() => new Date().toISOString());
  }

  async calculate(
    input: CutListInput,
    options: { stockLengthFt?: number; kerfMm?: number } = {},
  ): Promise<QuickCalculationOutput> {
    if (!Number.isFinite(input.widthInches) || input.widthInches <= 0) {
      throw new ValidationError(
        "Width must be greater than zero.",
        "widthInches",
      );
    }
    if (!Number.isFinite(input.heightInches) || input.heightInches <= 0) {
      throw new ValidationError(
        "Height must be greater than zero.",
        "heightInches",
      );
    }

    const [settings, insetOverrides] = await Promise.all([
      this.settingsRepo.get(),
      this.catalogService.getInsetOverrides(),
    ]);

    const cutList = generateItemCutList(
      {
        ...input,
        customInsets: {
          ...(insetOverrides[input.typologySlug] ?? {}),
          ...(input.customInsets ?? {}),
        },
      },
      {
        squareUpStepInches: settings.squareUpStepInches ?? 0,
        minBillableSqft: settings.minBillableSqft ?? 0,
      },
    );

    const stockLenFt =
      options.stockLengthFt ?? settings.defaultStockLengthFt ?? 16;
    const kerfMm = options.kerfMm ?? settings.sawKerfMm ?? 4;

    const barPlans = optimizeBarNesting(cutList.aluminiumCuts, {
      stockLengthInches: stockLenFt * 12,
      kerfMm,
    });

    const acpPlan = optimizeAcpSheetLayout(
      cutList.panelCuts.filter((p) => p.material === "ACP"),
    );
    const jaliPlan = optimizeJaliRollLayout(
      cutList.panelCuts.filter((p) => p.material === "Mesh"),
    );

    return { cutList, barPlans, acpPlan, jaliPlan };
  }

  async getSavedCalculations(): Promise<QuickCalculation[]> {
    return this.quickCalcRepo.findAll();
  }

  async saveCalculation(
    input: SaveQuickCalculationInput,
  ): Promise<QuickCalculation> {
    const title = (input.title ?? "").trim();
    if (!title) {
      throw new ValidationError("Calculation title is required.", "title");
    }
    if (!Number.isFinite(input.widthInches) || input.widthInches <= 0) {
      throw new ValidationError("Width must be positive.", "widthInches");
    }
    if (!Number.isFinite(input.heightInches) || input.heightInches <= 0) {
      throw new ValidationError("Height must be positive.", "heightInches");
    }

    return this.quickCalcRepo.save({
      id: this.deps.generateId(),
      title,
      typologySlug: input.typologySlug,
      widthInches: input.widthInches,
      heightInches: input.heightInches,
      quantity: Math.max(1, Math.round(input.quantity || 1)),
      configJson: input.configJson ?? "{}",
      now: this.now(),
    });
  }

  async deleteCalculation(id: string): Promise<void> {
    return this.quickCalcRepo.delete(id);
  }
}
