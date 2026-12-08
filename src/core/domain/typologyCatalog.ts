export type TypologyFamily =
  | "sliding"
  | "casement"
  | "fixed"
  | "door"
  | "partition"
  | "ventilator";

export interface TypologyInsetRule {
  frameDeductionInches: number;
  shutterOverlapInches: number;
  glassWidthDeductionInches: number;
  glassHeightDeductionInches: number;
  panelSplitRatio: number; // fraction of height for lower ACP/board panel (0..1)
  outerSectionName: string;
  shutterSectionName: string;
  interlockSectionName: string;
  beadingSectionName: string;
}

export interface TypologySpec {
  slug: string;
  title: string;
  shortTitle: string;
  family: TypologyFamily;
  seriesLabel: string;
  trackCount: number;
  shutterCount: number;
  glassShutterCount: number;
  meshShutterCount: number;
  hasAcpPanel: boolean;
  hasGlass: boolean;
  hasGrill: boolean;
  insets: TypologyInsetRule;
}

export const TYPOLOGY_CATALOG: readonly TypologySpec[] = [
  // Sliding Windows — 18mm Series
  {
    slug: "sliding_18mm_2t",
    title: "18mm Sliding (2 Track • 2 Glass)",
    shortTitle: "18mm 2T",
    family: "sliding",
    seriesLabel: "18mm Standard",
    trackCount: 2,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 1.5,
      shutterOverlapInches: 0.75,
      glassWidthDeductionInches: 2.25,
      glassHeightDeductionInches: 2.5,
      panelSplitRatio: 0,
      outerSectionName: "18mm 2-Track Outer",
      shutterSectionName: "18mm Bearing Bottom / Handle",
      interlockSectionName: "18mm Interlock",
      beadingSectionName: "18mm Top / Clip",
    },
  },
  {
    slug: "sliding_18mm_3t",
    title: "18mm Sliding (3 Track • 3 Glass)",
    shortTitle: "18mm 3T",
    family: "sliding",
    seriesLabel: "18mm Standard",
    trackCount: 3,
    shutterCount: 3,
    glassShutterCount: 3,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 1.5,
      shutterOverlapInches: 0.75,
      glassWidthDeductionInches: 2.25,
      glassHeightDeductionInches: 2.5,
      panelSplitRatio: 0,
      outerSectionName: "18mm 3-Track Outer",
      shutterSectionName: "18mm Bearing Bottom / Handle",
      interlockSectionName: "18mm Interlock",
      beadingSectionName: "18mm Top / Clip",
    },
  },
  {
    slug: "sliding_18mm_3t_mesh",
    title: "18mm Sliding (3 Track • 2 Glass + 1 Mesh)",
    shortTitle: "18mm 3T+Mesh",
    family: "sliding",
    seriesLabel: "18mm Standard",
    trackCount: 3,
    shutterCount: 3,
    glassShutterCount: 2,
    meshShutterCount: 1,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 1.5,
      shutterOverlapInches: 0.75,
      glassWidthDeductionInches: 2.25,
      glassHeightDeductionInches: 2.5,
      panelSplitRatio: 0,
      outerSectionName: "18mm 3-Track Outer",
      shutterSectionName: "18mm Bearing Bottom / Handle",
      interlockSectionName: "18mm Interlock",
      beadingSectionName: "18mm Top / Mesh Clip",
    },
  },

  // Sliding Windows — 27mm Domal / Heavy Series
  {
    slug: "sliding_27mm_2t",
    title: "27mm Domal Sliding (2 Track • 2 Glass)",
    shortTitle: "27mm 2T",
    family: "sliding",
    seriesLabel: "27mm Series",
    trackCount: 2,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 1.0,
      glassWidthDeductionInches: 3.0,
      glassHeightDeductionInches: 3.25,
      panelSplitRatio: 0,
      outerSectionName: "27mm 2-Track Frame",
      shutterSectionName: "27mm Shutter Handle",
      interlockSectionName: "27mm Interlock",
      beadingSectionName: "27mm Glazing Clip",
    },
  },
  {
    slug: "sliding_27mm_3t",
    title: "27mm Domal Sliding (3 Track • 3 Glass)",
    shortTitle: "27mm 3T",
    family: "sliding",
    seriesLabel: "27mm Series",
    trackCount: 3,
    shutterCount: 3,
    glassShutterCount: 3,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 1.0,
      glassWidthDeductionInches: 3.0,
      glassHeightDeductionInches: 3.25,
      panelSplitRatio: 0,
      outerSectionName: "27mm 3-Track Frame",
      shutterSectionName: "27mm Shutter Handle",
      interlockSectionName: "27mm Interlock",
      beadingSectionName: "27mm Glazing Clip",
    },
  },
  {
    slug: "sliding_27mm_3t_mesh",
    title: "27mm Domal Sliding (3 Track • 2 Glass + 1 Mesh)",
    shortTitle: "27mm 3T+Mesh",
    family: "sliding",
    seriesLabel: "27mm Series",
    trackCount: 3,
    shutterCount: 3,
    glassShutterCount: 2,
    meshShutterCount: 1,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 1.0,
      glassWidthDeductionInches: 3.0,
      glassHeightDeductionInches: 3.25,
      panelSplitRatio: 0,
      outerSectionName: "27mm 3-Track Frame",
      shutterSectionName: "27mm Shutter Handle",
      interlockSectionName: "27mm Interlock",
      beadingSectionName: "27mm Mesh / Glazing Clip",
    },
  },
  {
    slug: "sliding_27mm_4t",
    title: "27mm Domal Sliding (4 Track • 3 Glass + 1 Mesh)",
    shortTitle: "27mm 4T+Mesh",
    family: "sliding",
    seriesLabel: "27mm Series",
    trackCount: 4,
    shutterCount: 4,
    glassShutterCount: 3,
    meshShutterCount: 1,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 1.0,
      glassWidthDeductionInches: 3.0,
      glassHeightDeductionInches: 3.25,
      panelSplitRatio: 0,
      outerSectionName: "27mm 4-Track Frame",
      shutterSectionName: "27mm Shutter Handle",
      interlockSectionName: "27mm Interlock",
      beadingSectionName: "27mm Mesh / Glazing Clip",
    },
  },

  // Casement & Fixed Windows
  {
    slug: "casement_single",
    title: "Openable Casement (Single Shutter)",
    shortTitle: "Casement 1S",
    family: "casement",
    seriesLabel: "Casement 40mm",
    trackCount: 1,
    shutterCount: 1,
    glassShutterCount: 1,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 3.25,
      glassHeightDeductionInches: 3.25,
      panelSplitRatio: 0,
      outerSectionName: "Casement Z-Outer Frame",
      shutterSectionName: "Casement T-Shutter",
      interlockSectionName: "Casement Mullion",
      beadingSectionName: "Casement Glazing Bead",
    },
  },
  {
    slug: "casement_double",
    title: "Openable Casement (Double Shutter)",
    shortTitle: "Casement 2S",
    family: "casement",
    seriesLabel: "Casement 40mm",
    trackCount: 1,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 3.0,
      glassHeightDeductionInches: 3.25,
      panelSplitRatio: 0,
      outerSectionName: "Casement Z-Outer Frame",
      shutterSectionName: "Casement T-Shutter",
      interlockSectionName: "Casement Center Mullion",
      beadingSectionName: "Casement Glazing Bead",
    },
  },
  {
    slug: "casement_top_hung",
    title: "Openable Window (Top Hung)",
    shortTitle: "Top Hung",
    family: "casement",
    seriesLabel: "Casement 40mm",
    trackCount: 1,
    shutterCount: 1,
    glassShutterCount: 1,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 3.0,
      glassHeightDeductionInches: 3.0,
      panelSplitRatio: 0,
      outerSectionName: "Casement Z-Outer Frame",
      shutterSectionName: "Casement T-Shutter",
      interlockSectionName: "Casement Mullion",
      beadingSectionName: "Casement Glazing Bead",
    },
  },
  {
    slug: "fixed_single",
    title: "Fixed Glass Window (Single Panel)",
    shortTitle: "Fixed 1P",
    family: "fixed",
    seriesLabel: "Fixed Box",
    trackCount: 1,
    shutterCount: 1,
    glassShutterCount: 1,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 1.5,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 2.25,
      glassHeightDeductionInches: 2.25,
      panelSplitRatio: 0,
      outerSectionName: "Fixed Outer Box Pipe",
      shutterSectionName: "Fixed Clip / Angle",
      interlockSectionName: "Fixed Mullion",
      beadingSectionName: "Fixed Glazing Bead",
    },
  },
  {
    slug: "fixed_mullion",
    title: "Fixed Window (Multi-Panel / Mullion)",
    shortTitle: "Fixed 2P",
    family: "fixed",
    seriesLabel: "Fixed Box",
    trackCount: 1,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 1.5,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 2.25,
      glassHeightDeductionInches: 2.25,
      panelSplitRatio: 0,
      outerSectionName: "Fixed Outer Box Pipe",
      shutterSectionName: "Fixed Clip / Angle",
      interlockSectionName: "Fixed Center Mullion",
      beadingSectionName: "Fixed Glazing Bead",
    },
  },
  {
    slug: "window_with_grill",
    title: "Sliding Window with Safety Grill",
    shortTitle: "Sliding+Grill",
    family: "sliding",
    seriesLabel: "18mm + Grill",
    trackCount: 2,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: true,
    insets: {
      frameDeductionInches: 1.5,
      shutterOverlapInches: 0.75,
      glassWidthDeductionInches: 2.25,
      glassHeightDeductionInches: 2.5,
      panelSplitRatio: 0,
      outerSectionName: "18mm 2-Track + Grill Frame",
      shutterSectionName: "18mm Bearing Bottom / Handle",
      interlockSectionName: "18mm Interlock",
      beadingSectionName: "Grill Pipe / Flat Bar",
    },
  },

  // Doors
  {
    slug: "door_single_glass",
    title: "Aluminium Door (Single Shutter • Full Glass)",
    shortTitle: "Door 1S Glass",
    family: "door",
    seriesLabel: "Door 45mm",
    trackCount: 1,
    shutterCount: 1,
    glassShutterCount: 1,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.5,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 4.5,
      glassHeightDeductionInches: 5.5,
      panelSplitRatio: 0,
      outerSectionName: "Door Frame L-Pipe",
      shutterSectionName: "Door Shutter Stile / Top-Bottom",
      interlockSectionName: "Door Lock Rail",
      beadingSectionName: "Door Glazing Bead",
    },
  },
  {
    slug: "door_single_half_acp",
    title: "Aluminium Door (Single • Half Glass + Half ACP)",
    shortTitle: "Door 1S Half ACP",
    family: "door",
    seriesLabel: "Door 45mm",
    trackCount: 1,
    shutterCount: 1,
    glassShutterCount: 1,
    meshShutterCount: 0,
    hasAcpPanel: true,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.5,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 4.5,
      glassHeightDeductionInches: 5.5,
      panelSplitRatio: 0.4,
      outerSectionName: "Door Frame L-Pipe",
      shutterSectionName: "Door Shutter Stile / Top-Bottom",
      interlockSectionName: "Door Mid Lock Rail",
      beadingSectionName: "Door Glazing Bead",
    },
  },
  {
    slug: "door_single_full_acp",
    title: "Aluminium Door (Single • Full ACP / Panel)",
    shortTitle: "Door 1S Full ACP",
    family: "door",
    seriesLabel: "Door 45mm",
    trackCount: 1,
    shutterCount: 1,
    glassShutterCount: 0,
    meshShutterCount: 0,
    hasAcpPanel: true,
    hasGlass: false,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.5,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 4.5,
      glassHeightDeductionInches: 5.5,
      panelSplitRatio: 1,
      outerSectionName: "Door Frame L-Pipe",
      shutterSectionName: "Door Shutter Stile / Top-Bottom",
      interlockSectionName: "Door Mid Lock Rail",
      beadingSectionName: "Door Panel Clip",
    },
  },
  {
    slug: "door_double_glass",
    title: "Aluminium Door (Double Shutter • Full Glass)",
    shortTitle: "Door 2S Glass",
    family: "door",
    seriesLabel: "Door 45mm",
    trackCount: 1,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.5,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 4.5,
      glassHeightDeductionInches: 5.5,
      panelSplitRatio: 0,
      outerSectionName: "Door Frame L-Pipe",
      shutterSectionName: "Door Shutter Stile / Top-Bottom",
      interlockSectionName: "Door Meeting Rebate",
      beadingSectionName: "Door Glazing Bead",
    },
  },
  {
    slug: "door_double_half_acp",
    title: "Aluminium Door (Double • Half Glass + Half ACP)",
    shortTitle: "Door 2S Half ACP",
    family: "door",
    seriesLabel: "Door 45mm",
    trackCount: 1,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: true,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.5,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 4.5,
      glassHeightDeductionInches: 5.5,
      panelSplitRatio: 0.4,
      outerSectionName: "Door Frame L-Pipe",
      shutterSectionName: "Door Shutter Stile / Top-Bottom",
      interlockSectionName: "Door Mid Lock Rail",
      beadingSectionName: "Door Glazing Bead",
    },
  },

  // Partitions
  {
    slug: "partition_full_glass",
    title: "Office Partition (Full Glass)",
    shortTitle: "Partition Glass",
    family: "partition",
    seriesLabel: "25mm/63mm Partition",
    trackCount: 1,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 2.5,
      glassHeightDeductionInches: 2.5,
      panelSplitRatio: 0,
      outerSectionName: "Partition Outer Box Pipe",
      shutterSectionName: "Partition Vertical Mullion",
      interlockSectionName: "Partition Transom Pipe",
      beadingSectionName: "Partition Glazing Clip",
    },
  },
  {
    slug: "partition_half_acp",
    title: "Office Partition (Half Glass + Half ACP)",
    shortTitle: "Partition Half ACP",
    family: "partition",
    seriesLabel: "25mm/63mm Partition",
    trackCount: 1,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: true,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 2.5,
      glassHeightDeductionInches: 2.5,
      panelSplitRatio: 0.35,
      outerSectionName: "Partition Outer Box Pipe",
      shutterSectionName: "Partition Vertical Mullion",
      interlockSectionName: "Partition Mid Divider Pipe",
      beadingSectionName: "Partition Glazing Clip",
    },
  },
  {
    slug: "partition_cabin_door",
    title: "Office Cabin Partition with Door",
    shortTitle: "Cabin + Door",
    family: "partition",
    seriesLabel: "25mm/63mm Partition",
    trackCount: 1,
    shutterCount: 2,
    glassShutterCount: 2,
    meshShutterCount: 0,
    hasAcpPanel: true,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 2.0,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 3.0,
      glassHeightDeductionInches: 3.0,
      panelSplitRatio: 0.35,
      outerSectionName: "Partition Outer Box Pipe",
      shutterSectionName: "Partition Door / Mullion",
      interlockSectionName: "Partition Transom",
      beadingSectionName: "Partition Glazing Clip",
    },
  },

  // Ventilators
  {
    slug: "ventilator_louver",
    title: "Louvered / Exhaust Fan Ventilator",
    shortTitle: "Vent Louver",
    family: "ventilator",
    seriesLabel: "Ventilator",
    trackCount: 1,
    shutterCount: 1,
    glassShutterCount: 1,
    meshShutterCount: 0,
    hasAcpPanel: false,
    hasGlass: true,
    hasGrill: false,
    insets: {
      frameDeductionInches: 1.5,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 2.0,
      glassHeightDeductionInches: 2.0,
      panelSplitRatio: 0,
      outerSectionName: "Ventilator Outer Box",
      shutterSectionName: "Louver Bracket / Clip",
      interlockSectionName: "Ventilator Divider",
      beadingSectionName: "Louver Glass Strip",
    },
  },
  {
    slug: "ventilator_mesh",
    title: "Ventilator with Mosquito Mesh",
    shortTitle: "Vent + Mesh",
    family: "ventilator",
    seriesLabel: "Ventilator",
    trackCount: 1,
    shutterCount: 1,
    glassShutterCount: 0,
    meshShutterCount: 1,
    hasAcpPanel: false,
    hasGlass: false,
    hasGrill: false,
    insets: {
      frameDeductionInches: 1.5,
      shutterOverlapInches: 0,
      glassWidthDeductionInches: 2.0,
      glassHeightDeductionInches: 2.0,
      panelSplitRatio: 0,
      outerSectionName: "Ventilator Outer Box",
      shutterSectionName: "Mesh Frame",
      interlockSectionName: "Ventilator Divider",
      beadingSectionName: "Mesh Rubber Beading",
    },
  },
];

export const getTypologyBySlug = (slug: string): TypologySpec | undefined =>
  TYPOLOGY_CATALOG.find((item) => item.slug === slug);

export const getTypologiesByFamily = (
  family: TypologyFamily,
): TypologySpec[] => TYPOLOGY_CATALOG.filter((item) => item.family === family);

/**
 * Resolves a human-readable item name (from existing invoices/wizard) to the best matching typology.
 */
export const resolveTypologyFromItemName = (name: string): TypologySpec => {
  const lower = name.toLowerCase();

  if (lower.includes("grill")) {
    return getTypologyBySlug("window_with_grill")!;
  }
  if (lower.includes("27mm") || lower.includes("domal")) {
    if (lower.includes("4 track")) return getTypologyBySlug("sliding_27mm_4t")!;
    if (lower.includes("mesh")) return getTypologyBySlug("sliding_27mm_3t_mesh")!;
    if (lower.includes("3 track")) return getTypologyBySlug("sliding_27mm_3t")!;
    return getTypologyBySlug("sliding_27mm_2t")!;
  }
  if (lower.includes("sliding") && lower.includes("door")) {
    return getTypologyBySlug("sliding_27mm_2t")!;
  }
  if (lower.includes("sliding")) {
    if (lower.includes("4 track")) return getTypologyBySlug("sliding_27mm_4t")!;
    if (lower.includes("mesh")) return getTypologyBySlug("sliding_18mm_3t_mesh")!;
    if (lower.includes("3 track")) return getTypologyBySlug("sliding_18mm_3t")!;
    return getTypologyBySlug("sliding_18mm_2t")!;
  }
  if (lower.includes("door")) {
    if (lower.includes("double") && lower.includes("half")) {
      return getTypologyBySlug("door_double_half_acp")!;
    }
    if (lower.includes("double")) {
      return getTypologyBySlug("door_double_glass")!;
    }
    if (lower.includes("full acp") || lower.includes("full sheet")) {
      return getTypologyBySlug("door_single_full_acp")!;
    }
    if (lower.includes("half")) {
      return getTypologyBySlug("door_single_half_acp")!;
    }
    return getTypologyBySlug("door_single_glass")!;
  }
  if (lower.includes("openable") || lower.includes("casement")) {
    if (lower.includes("top hung")) return getTypologyBySlug("casement_top_hung")!;
    if (lower.includes("double")) return getTypologyBySlug("casement_double")!;
    return getTypologyBySlug("casement_single")!;
  }
  if (lower.includes("fixed")) {
    if (lower.includes("mullion") || lower.includes("multi")) {
      return getTypologyBySlug("fixed_mullion")!;
    }
    return getTypologyBySlug("fixed_single")!;
  }
  if (lower.includes("partition")) {
    if (lower.includes("cabin") || lower.includes("door")) {
      return getTypologyBySlug("partition_cabin_door")!;
    }
    if (lower.includes("half") || lower.includes("acp") || lower.includes("board")) {
      return getTypologyBySlug("partition_half_acp")!;
    }
    return getTypologyBySlug("partition_full_glass")!;
  }
  if (lower.includes("ventilator") || lower.includes("louver")) {
    if (lower.includes("mesh")) return getTypologyBySlug("ventilator_mesh")!;
    return getTypologyBySlug("ventilator_louver")!;
  }

  return getTypologyBySlug("sliding_18mm_2t")!;
};
