import {
  AcpSheetPlan,
  aggregateProjectCutList,
  generateItemCutList,
  IInvoiceRepository,
  InvoiceItem,
  ISettingsRepository,
  IShopStockRepository,
  ItemCutListResult,
  JaliRollPlan,
  NotFoundError,
  optimizeAcpSheetLayout,
  optimizeBarNesting,
  optimizeJaliRollLayout,
  ProjectMaterialSummary,
  resolveTypologyFromItemName,
  SectionNestingSummary,
} from "@/core/domain";
import { CatalogService } from "./CatalogService";

export interface ProjectMaterialPlan {
  itemCutLists: ItemCutListResult[];
  summary: ProjectMaterialSummary;
  barPlans: SectionNestingSummary[];
  acpPlan: AcpSheetPlan;
  jaliPlan: JaliRollPlan;
}

export class MaterialPlanService {
  constructor(
    private readonly invoiceRepo: IInvoiceRepository,
    private readonly stockRepo: IShopStockRepository,
    private readonly settingsRepo: ISettingsRepository,
    private readonly catalogService: CatalogService,
  ) {}

  async buildPlanForItems(
    items: InvoiceItem[],
    options: { matchShopStock?: boolean; matchFinishColor?: boolean } = {},
  ): Promise<ProjectMaterialPlan> {
    const [settings, insetOverrides, shopStock] = await Promise.all([
      this.settingsRepo.get(),
      this.catalogService.getInsetOverrides(),
      options.matchShopStock !== false
        ? this.stockRepo.findAll()
        : Promise.resolve([]),
    ]);

    const itemCutLists = items.map((item) => {
      const typologySlug =
        item.spec?.typologySlug || resolveTypologyFromItemName(item.name).slug;
      const customInsets = insetOverrides[typologySlug];

      return generateItemCutList(
        {
          typologySlug,
          widthInches: item.length,
          heightInches: item.width,
          quantity: item.quantity,
          finishColor: item.spec?.color || "Anodized",
          customInsets,
        },
        {
          squareUpStepInches: settings.squareUpStepInches ?? 0,
          minBillableSqft: settings.minBillableSqft ?? 0,
        },
      );
    });

    const summary = aggregateProjectCutList(itemCutLists);
    const stockLengthInches = (settings.defaultStockLengthFt ?? 16) * 12;

    const barPlans = optimizeBarNesting(summary.aluminiumCuts, {
      stockLengthInches,
      kerfMm: settings.sawKerfMm ?? 4,
      availableStock: shopStock,
      matchFinishColor: options.matchFinishColor ?? true,
    });

    const acpPieces = summary.panelCuts.filter((p) => p.material === "ACP");
    const jaliPieces = summary.panelCuts.filter((p) => p.material === "Mesh");

    const acpPlan = optimizeAcpSheetLayout(acpPieces);
    const jaliPlan = optimizeJaliRollLayout(jaliPieces);

    return {
      itemCutLists,
      summary,
      barPlans,
      acpPlan,
      jaliPlan,
    };
  }

  async buildPlanForInvoice(
    invoiceId: string,
    options?: { matchShopStock?: boolean; matchFinishColor?: boolean },
  ): Promise<ProjectMaterialPlan> {
    const invoice = await this.invoiceRepo.findById(invoiceId);
    if (!invoice) {
      throw new NotFoundError("Invoice or quotation not found.");
    }
    return this.buildPlanForItems(invoice.items ?? [], options);
  }

  async buildPlanForClient(
    clientId: string,
    options?: { matchShopStock?: boolean; matchFinishColor?: boolean },
  ): Promise<ProjectMaterialPlan> {
    const allDocs = await this.invoiceRepo.findAll();
    const clientDocs = allDocs.filter((doc) => doc.clientId === clientId);
    const detailed = await Promise.all(
      clientDocs.map((doc) => this.invoiceRepo.findById(doc.id)),
    );
    const items = detailed.flatMap((doc) => doc?.items ?? []);
    return this.buildPlanForItems(items, options);
  }
}
