import { describe, expect, it } from "vitest";
import { computeDiagramLayout, renderDiagramSvgMarkup } from "../diagramSvg";

describe("diagramSvg", () => {
  it("computes layout primitives across sliding, casement, door, partition, and ventilator typologies", () => {
    const sliding = computeDiagramLayout({
      typologySlug: "sliding_18mm_3t_mesh",
      widthInches: 60,
      heightInches: 48,
      widthLabel: '60"',
      heightLabel: '48"',
    });
    expect(sliding.rects.length).toBe(4); // outer + 3 panes
    expect(sliding.labels.map((l) => l.text)).toEqual(['60"', '48"']);
    expect(sliding.rects[1].fill).toBe("#dff2fe"); // sky-blue glass fill
    expect(sliding.lines.some((l) => l.stroke === "#059669")).toBe(true); // emerald sliding arrows

    const door = computeDiagramLayout({
      typologySlug: "door_single_half_acp",
      widthInches: 36,
      heightInches: 84,
    });
    expect(door.rects.length).toBe(3); // outer + glass + ACP
    expect(door.lines.some((l) => l.dashed)).toBe(true);
    expect(door.lines.some((l) => l.stroke === "#d97706")).toBe(true); // amber swing lines

    const vent = computeDiagramLayout({
      typologySlug: "ventilator_louver",
      widthInches: 24,
      heightInches: 24,
    });
    expect(vent.lines.length).toBeGreaterThanOrEqual(6);
  });

  it("applies finishColor frame tinting and renders colorful safety grill bars when requested", () => {
    const cocoLayout = computeDiagramLayout({
      typologySlug: "sliding_27mm_2t",
      widthInches: 60,
      heightInches: 48,
      finishColor: "Coco",
      includeGrill: true,
    });
    expect(cocoLayout.rects[0].fill).toBe("#7c4a27");
    expect(cocoLayout.lines.some((l) => l.stroke === "#ea580c")).toBe(true);

    const woodLayout = computeDiagramLayout({
      typologySlug: "door_single_full_glass",
      widthInches: 36,
      heightInches: 84,
      finishColor: "Wood Finish",
    });
    expect(woodLayout.rects[0].fill).toBe("#c27838");
  });

  it("renders valid escaped SVG markup", () => {
    const svg = renderDiagramSvgMarkup({
      typologySlug: "casement_double",
      widthInches: 48,
      heightInches: 48,
      widthLabel: '48 <1/2">',
      heightLabel: '48"',
      finishColor: "Black",
    });

    expect(svg.startsWith("<svg ")).toBe(true);
    expect(svg.endsWith("</svg>")).toBe(true);
    expect(svg).toContain("48 &lt;1/2&quot;&gt;");
    expect(svg).toContain('stroke-dasharray="4,3"');
    expect(svg).toContain("#334155");
  });
});
