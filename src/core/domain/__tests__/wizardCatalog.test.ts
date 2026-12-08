import { describe, expect, it } from "vitest";
import { formatItemSpecLines } from "../fabricationCatalog";
import { getSubParticularOptions } from "../particulars";
import { validateCreateInvoiceInput } from "../validation";
import {
  getCategoryVisualOptions,
  getFinishVisualOptions,
  getGlassTypeVisualOptions,
  getItemTypeVisualOptions,
  getPipeDetailVisualOptions,
  GLASS_TYPE_OPTIONS,
  ITEM_TYPE_VISUAL_OPTIONS,
  PIPE_DETAIL_VISUAL_OPTIONS,
  resolveDefaultRateForSelection,
} from "../wizardCatalog";

describe("wizardCatalog", () => {
  it("provides visual item types covering all 7 standard workshop item families", () => {
    expect(ITEM_TYPE_VISUAL_OPTIONS).toHaveLength(7);
    const values = ITEM_TYPE_VISUAL_OPTIONS.map((o) => o.value);
    expect(values).toContain("Sliding window with grill");
    expect(values).toContain("Sliding window");
    expect(values).toContain("Door");
    expect(values).toContain("Ventilator");
    for (const option of ITEM_TYPE_VISUAL_OPTIONS) {
      expect(option.visualKey.length).toBeGreaterThan(0);
      expect(option.typologySlug).toBeTruthy();
    }
  });

  it("expands sliding options with Mini Domal, Micro, Classic/Neo/Sleekline, and Eliteline while preserving legacy options", () => {
    const slidingOpts = getSubParticularOptions("Sliding window");
    expect(slidingOpts).toContain("Ind Window 18mm Sliding");
    expect(slidingOpts).toContain("27mm Domal Sliding");
    expect(slidingOpts).toContain("3 Track - 2 Glass + 1 Mesh");
    expect(slidingOpts).toContain("20mm Mini Domal Sliding");
    expect(slidingOpts).toContain("23mm Micro Sliding");
    expect(slidingOpts).toContain("27mm Classic / Neo Sliding");
    expect(slidingOpts).toContain("27mm Sleekline Sliding");
    expect(slidingOpts).toContain("29mm Eliteline Sliding");

    const visualCats = getCategoryVisualOptions("Sliding window", [
      "Custom 35mm Euro Track",
      "20mm Mini Domal Sliding", // duplicate case check
    ]);
    expect(
      visualCats.some(
        (o) => o.value === "20mm Mini Domal Sliding" && o.badge === "20mm",
      ),
    ).toBe(true);
    expect(
      visualCats.filter((o) => o.value === "20mm Mini Domal Sliding"),
    ).toHaveLength(1);
    expect(
      visualCats.some(
        (o) => o.value === "Custom 35mm Euro Track" && o.badge === "Custom",
      ),
    ).toBe(true);
  });

  it("returns colorful finish swatches including custom SQLite colors without duplicates", () => {
    const finishes = getFinishVisualOptions(["Forest Green", "Coco"]);
    expect(finishes.filter((f) => f.value.toLowerCase() === "coco")).toHaveLength(
      1,
    );
    const coco = finishes.find((f) => f.value === "Coco");
    expect(coco?.primaryColor).toBe("#5c3a21");
    const wood = finishes.find((f) => f.value === "Wood Finish");
    expect(wood?.visualKey).toBe("swatch_wood");
    const custom = finishes.find((f) => f.value === "Forest Green");
    expect(custom?.subtitle).toBe("Shop custom color");
    expect(custom?.primaryColor).toBe("#3b82f6");
  });

  it("exposes glass type options and pipe detail visual options", () => {
    expect(GLASS_TYPE_OPTIONS.map((g) => g.value)).toEqual([
      "Clear Glass (5mm)",
      "Tinted Glass",
      "Frosted / Pinhead Glass",
      "Toughened Glass",
      "SGU (Single Glass)",
      "DGU (Double Glass)",
    ]);
    expect(
      PIPE_DETAIL_VISUAL_OPTIONS.some((p) => p.value === "27mm Domal Section"),
    ).toBe(true);
    expect(
      PIPE_DETAIL_VISUAL_OPTIONS.some((p) => p.value === "45mm Door Section"),
    ).toBe(true);
  });

  it("formats and validates optional glassType and includeGrill cleanly", () => {
    const plainLines = formatItemSpecLines({
      itemType: "Sliding window",
      category: "Ind Window 18mm Sliding",
      color: "White",
      pipeDetail: "18mm Regular",
      floorLocation: "1st Floor",
      roomLocation: "Hall",
      hardware: {
        bearing: "Bearing",
        lock: "Star Lock",
        woolPile: true,
        screwCount: 8,
        gasket: "EPDM",
      },
    });
    expect(plainLines).toEqual([
      "Color: White | Pipe: 18mm Regular",
      "Location: 1st Floor • Hall",
      "Hardware: Bearing: Bearing, Lock: Star Lock, Wool Pile, Screws: 8, Gasket: EPDM",
    ]);

    const richLines = formatItemSpecLines({
      itemType: "Sliding window",
      category: "27mm Domal Sliding",
      color: "Coco",
      pipeDetail: "27mm Domal Section",
      glassType: "Toughened Glass",
      includeGrill: true,
      floorLocation: "Ground Floor",
      roomLocation: "Master Bedroom",
      hardware: {
        bearing: "Domal Bearing",
        lock: "Domal Lock",
        woolPile: true,
        screwCount: 12,
        gasket: "EPDM",
      },
    });
    expect(richLines[0]).toBe(
      "Color: Coco | Pipe: 27mm Domal Section | Glass: Toughened Glass | Safety Grill",
    );

    const validated = validateCreateInvoiceInput({
      clientId: "client-1",
      clientAddress: "14 Workshop Lane, Pune",
      items: [
        {
          name: "Sliding window 27mm Classic / Neo Sliding",
          length: 60,
          width: 48,
          rate: 450,
          quantity: 1,
          billableSqft: 20,
          spec: {
            itemType: "Sliding window",
            category: "27mm Classic / Neo Sliding",
            color: "Wood Finish",
            pipeDetail: "27mm Domal Section",
            floorLocation: "1st Floor",
            roomLocation: "Bedroom",
            includeGrill: true,
            glassType: "Tinted Glass",
            typologySlug: "sliding_27mm_2t",
            hardware: {
              bearing: "Domal Bearing",
              lock: "Domal Lock",
              woolPile: true,
              screwCount: 12,
              gasket: "EPDM",
            },
          },
        },
      ],
    });
    expect(validated.items[0].totalSqft).toBe(20);
    expect(validated.items[0].total).toBe(9000);
    expect(validated.items[0].spec?.glassType).toBe("Tinted Glass");
    expect(validated.items[0].spec?.includeGrill).toBe(true);
    expect(validated.items[0].spec?.typologySlug).toBe("sliding_27mm_2t");
  });

  it("merges custom item types, glass types, pipe details, and resolves default shop rates", () => {
    const customTypes = getItemTypeVisualOptions(["Curtain Wall", "Door"]);
    expect(customTypes.filter((t) => t.value === "Door")).toHaveLength(1);
    expect(
      customTypes.some((t) => t.value === "Curtain Wall" && t.badge === "Custom"),
    ).toBe(true);

    const customGlass = getGlassTypeVisualOptions(["12mm Acoustic Glass"]);
    expect(
      customGlass.some(
        (g) => g.value === "12mm Acoustic Glass" && g.badge === "Custom",
      ),
    ).toBe(true);

    const customPipes = getPipeDetailVisualOptions(["75mm Box Pipe"]);
    expect(
      customPipes.some((p) => p.value === "75mm Box Pipe" && p.badge === "Custom"),
    ).toBe(true);

    const rate = resolveDefaultRateForSelection(
      {
        businessName: "Test",
        address: "",
        phone: "",
        email: "",
        gstin: "",
        invoicePrefix: "INV-",
        currency: "INR",
        bankDetails: "",
        darkMode: false,
        defaultRatePerSqft: 320,
        defaultRatesByType: { Door: 480 },
      },
      "door",
    );
    expect(rate).toBe(480);
    expect(
      resolveDefaultRateForSelection(
        {
          businessName: "Test",
          address: "",
          phone: "",
          email: "",
          gstin: "",
          invoicePrefix: "INV-",
          currency: "INR",
          bankDetails: "",
          darkMode: false,
          defaultRatePerSqft: 320,
        },
        "Partition",
      ),
    ).toBe(320);
  });
});
