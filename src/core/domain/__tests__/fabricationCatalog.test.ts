import { describe, expect, it } from "vitest";
import {
  BEARING_OPTIONS,
  COLOR_OPTIONS,
  createDefaultItemSpec,
  FLOOR_LOCATION_OPTIONS,
  formatItemSpecLines,
  formatItemTitle,
  GASKET_OPTIONS,
  LOCK_OPTIONS,
  PIPE_DETAIL_OPTIONS,
  ROOM_LOCATION_OPTIONS,
} from "../fabricationCatalog";
import { getSubParticularOptions } from "../particulars";

describe("fabricationCatalog", () => {
  it("exposes expected catalog options including Ind Window 18mm Sliding and EPDM/Nylon gaskets", () => {
    expect(getSubParticularOptions("Sliding window")).toContain(
      "Ind Window 18mm Sliding",
    );
    expect(COLOR_OPTIONS).toEqual(
      expect.arrayContaining(["White", "Coco", "Grey"]),
    );
    expect(PIPE_DETAIL_OPTIONS).toEqual(
      expect.arrayContaining(["40mm Handle", "50mm Section"]),
    );
    expect(BEARING_OPTIONS.length).toBeGreaterThanOrEqual(3);
    expect(LOCK_OPTIONS.length).toBeGreaterThanOrEqual(4);
    expect(GASKET_OPTIONS).toEqual(["EPDM", "Nylon", "None"]);
    expect(FLOOR_LOCATION_OPTIONS).toEqual(
      expect.arrayContaining(["Ground Floor", "First Floor"]),
    );
    expect(ROOM_LOCATION_OPTIONS).toEqual(
      expect.arrayContaining(["Bedroom", "Hall", "Kitchen", "Office"]),
    );
  });

  it("formats item title and concise spec lines while skipping empty/None fields", () => {
    const spec = createDefaultItemSpec();
    spec.itemType = "Sliding window";
    spec.category = "Ind Window 18mm Sliding";
    spec.color = "Coco";
    spec.pipeDetail = "40mm Handle";
    spec.floorLocation = "First Floor";
    spec.roomLocation = "Bedroom";
    spec.hardware = {
      bearing: "Heavy Duty Bearing",
      lock: "None",
      woolPile: true,
      screwCount: 16,
      gasket: "EPDM",
    };

    expect(formatItemTitle(spec.itemType, spec.category)).toBe(
      "Sliding window (Ind Window 18mm Sliding)",
    );

    const lines = formatItemSpecLines(spec);
    expect(lines).toEqual([
      "Color: Coco | Pipe: 40mm Handle",
      "Location: First Floor • Bedroom",
      "Hardware: Bearing: Heavy Duty Bearing, Wool Pile, Screws: 16, Gasket: EPDM",
    ]);
  });

  it("returns empty array when spec is null or empty", () => {
    expect(formatItemSpecLines(null)).toEqual([]);
    expect(
      formatItemSpecLines({
        itemType: "Door",
        category: "",
        color: "",
        pipeDetail: "",
        hardware: {
          bearing: "None",
          lock: "None",
          woolPile: false,
          screwCount: 0,
          gasket: "None",
        },
        floorLocation: "",
        roomLocation: "",
      }),
    ).toEqual([]);
  });

  it("applies custom default hardware overrides in createDefaultItemSpec", () => {
    const customized = createDefaultItemSpec({
      bearing: "Heavy Duty Bearing",
      lock: "Domal Lock",
      woolPile: false,
      screwCount: 12,
      gasket: "Nylon",
    });

    expect(customized.hardware).toEqual({
      bearing: "Heavy Duty Bearing",
      lock: "Domal Lock",
      woolPile: false,
      screwCount: 12,
      gasket: "Nylon",
    });
  });
});
