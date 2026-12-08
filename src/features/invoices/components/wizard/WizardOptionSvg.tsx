import { getTypologyBySlug } from "@/core/domain/typologyCatalog";
import { FabricationDiagram } from "@/features/drawing/FabricationDiagram";
import React, { useId } from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from "react-native-svg";

interface WizardOptionSvgProps {
  visualKey: string;
  typologySlug?: string;
  primaryColor?: string;
  secondaryColor?: string;
  finishColor?: string;
  includeGrill?: boolean;
  size?: number;
}

/**
 * Original colorful react-native-svg artwork for AluMetric wizard option tiles:
 * - Elevation thumbnails (via colorful FabricationDiagram)
 * - Finish & wood-grain swatches
 * - Glass types (Clear, Tinted, Frosted, Toughened, SGU, DGU)
 * - Aluminium pipe & extrusion cross-sections
 * - Hardware icons (Bearing, Lock, Gasket, Wool Pile, Screws)
 */
export const WizardOptionSvg = ({
  visualKey,
  typologySlug,
  primaryColor = "#38bdf8",
  secondaryColor = "#0284c7",
  finishColor,
  includeGrill,
  size = 56,
}: WizardOptionSvgProps) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");

  // 1. Elevation thumbnails for Item Types & Series/Categories
  const slugCandidate = typologySlug || visualKey;
  const matchedTypology = getTypologyBySlug(slugCandidate);
  if (matchedTypology || visualKey.startsWith("window_") || visualKey.startsWith("sliding_") || visualKey.startsWith("door_") || visualKey.startsWith("casement_") || visualKey.startsWith("fixed_") || visualKey.startsWith("partition_") || visualKey.startsWith("ventilator_")) {
    return (
      <View
        style={{ width: size + 16, height: size }}
        className="items-center justify-center"
      >
        <FabricationDiagram
          typologySlug={slugCandidate}
          widthInches={60}
          heightInches={48}
          finishColor={finishColor}
          includeGrill={includeGrill ?? visualKey === "window_with_grill"}
          compact
          displayWidth={size + 14}
          displayHeight={size - 2}
        />
      </View>
    );
  }

  // 2. Finish & Wood-Grain Swatches
  if (
    visualKey === "swatch_solid" ||
    visualKey === "swatch_metallic" ||
    visualKey === "swatch_wood"
  ) {
    const gradId = `sw_${uid}`;
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={secondaryColor} />
            <Stop offset="55%" stopColor={primaryColor} />
            <Stop offset="100%" stopColor={primaryColor} />
          </LinearGradient>
        </Defs>
        <Rect
          x={6}
          y={6}
          width={52}
          height={52}
          rx={12}
          fill={`url(#${gradId})`}
          stroke="#334155"
          strokeWidth={2}
        />
        {visualKey === "swatch_wood" ? (
          <>
            <Path
              d="M10 22 Q 26 16, 40 23 T 54 20"
              fill="none"
              stroke="#5c2d0c"
              strokeWidth={2}
              strokeLinecap="round"
            />
            <Path
              d="M10 34 Q 24 41, 42 32 T 54 36"
              fill="none"
              stroke="#78350f"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            <Path
              d="M12 46 Q 28 42, 46 48"
              fill="none"
              stroke="#5c2d0c"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </>
        ) : (
          <Path
            d="M13 18 L 28 12 L 16 32 Z"
            fill="#ffffff"
            fillOpacity={0.35}
          />
        )}
        <Circle
          cx={46}
          cy={46}
          r={5}
          fill="#ffffff"
          fillOpacity={0.4}
          stroke={secondaryColor}
          strokeWidth={1.2}
        />
      </Svg>
    );
  }

  // 3. Glass Type Artworks
  if (visualKey.startsWith("glass_")) {
    const gradId = `gl_${uid}`;
    if (visualKey === "glass_sgu" || visualKey === "glass_dgu") {
      const isDouble = visualKey === "glass_dgu";
      return (
        <Svg width={size} height={size} viewBox="0 0 64 64">
          <Defs>
            <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0%" stopColor="#e0f2fe" />
              <Stop offset="100%" stopColor={primaryColor} />
            </LinearGradient>
          </Defs>
          {/* Aluminium bottom track channel */}
          <Path
            d="M8 46 H56 V56 H8 Z"
            fill="#475569"
            stroke="#1e293b"
            strokeWidth={1.5}
          />
          <Rect x={14} y={46} width={36} height={4} fill="#94a3b8" />
          {/* Left / primary glass pane */}
          <Rect
            x={isDouble ? 18 : 26}
            y={8}
            width={10}
            height={40}
            rx={1.5}
            fill={`url(#${gradId})`}
            stroke="#0284c7"
            strokeWidth={1.8}
          />
          {isDouble ? (
            <>
              {/* Warm amber thermal spacer + argon gap */}
              <Rect x={28} y={38} width={8} height={10} fill="#f59e0b" />
              <Line
                x1={32}
                y1={12}
                x2={32}
                y2={35}
                stroke="#38bdf8"
                strokeDasharray="3,3"
                strokeWidth={1.2}
              />
              {/* Second glass pane */}
              <Rect
                x={36}
                y={8}
                width={10}
                height={40}
                rx={1.5}
                fill={`url(#${gradId})`}
                stroke="#0369a1"
                strokeWidth={1.8}
              />
            </>
          ) : (
            <Line
              x1={29}
              y1={14}
              x2={33}
              y2={24}
              stroke="#ffffff"
              strokeWidth={1.8}
              strokeLinecap="round"
            />
          )}
        </Svg>
      );
    }

    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={primaryColor} />
            <Stop offset="100%" stopColor={secondaryColor} />
          </LinearGradient>
        </Defs>
        {/* Outer slim frame */}
        <Rect
          x={8}
          y={8}
          width={48}
          height={48}
          rx={8}
          fill="#334155"
          stroke="#1e293b"
          strokeWidth={1.5}
        />
        {/* Glass pane */}
        <Rect
          x={13}
          y={13}
          width={38}
          height={38}
          rx={4}
          fill={`url(#${gradId})`}
          stroke="#e0f2fe"
          strokeWidth={1.2}
        />
        {/* Diagonal shine lines */}
        <Line
          x1={18}
          y1={30}
          x2={34}
          y2={17}
          stroke="#ffffff"
          strokeOpacity={0.85}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Line
          x1={22}
          y1={37}
          x2={33}
          y2={28}
          stroke="#ffffff"
          strokeOpacity={0.65}
          strokeWidth={2}
          strokeLinecap="round"
        />
        {visualKey === "glass_frosted" && (
          <>
            <Circle cx={24} cy={43} r={1.6} fill="#64748b" />
            <Circle cx={33} cy={41} r={1.6} fill="#64748b" />
            <Circle cx={42} cy={35} r={1.6} fill="#64748b" />
            <Circle cx={40} cy={44} r={1.6} fill="#64748b" />
          </>
        )}
        {visualKey === "glass_toughened" && (
          <Polygon
            points="42,33 47,45 37,45"
            fill="#f59e0b"
            stroke="#ffffff"
            strokeWidth={1.2}
          />
        )}
      </Svg>
    );
  }

  // 4. Pipe / Section Cross-Section Profiles
  if (visualKey.startsWith("pipe_")) {
    const gradId = `pp_${uid}`;
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor="#60a5fa" />
            <Stop offset="100%" stopColor="#2563eb" />
          </LinearGradient>
        </Defs>
        {visualKey === "pipe_slim" && (
          <>
            <Rect
              x={16}
              y={10}
              width={32}
              height={44}
              rx={4}
              fill={`url(#${gradId})`}
              stroke="#1e3a8a"
              strokeWidth={2}
            />
            <Rect x={22} y={16} width={20} height={32} rx={2} fill="#eff6ff" />
            <Line
              x1={32}
              y1={16}
              x2={32}
              y2={48}
              stroke="#f59e0b"
              strokeWidth={2.5}
            />
          </>
        )}
        {visualKey === "pipe_heavy" && (
          <>
            <Rect
              x={10}
              y={12}
              width={44}
              height={40}
              rx={4}
              fill={`url(#${gradId})`}
              stroke="#1e3a8a"
              strokeWidth={2}
            />
            <Rect x={15} y={17} width={14} height={30} rx={2} fill="#e0f2fe" />
            <Rect x={35} y={17} width={14} height={30} rx={2} fill="#e0f2fe" />
            <Rect x={27} y={8} width={10} height={5} rx={1.5} fill="#f59e0b" />
          </>
        )}
        {visualKey === "pipe_handle" && (
          <>
            <Path
              d="M18 10 H44 V54 H18 V44 H33 V20 H18 Z"
              fill={`url(#${gradId})`}
              stroke="#1e3a8a"
              strokeWidth={2}
            />
            <Rect x={38} y={24} width={6} height={16} rx={2} fill="#fbbf24" />
          </>
        )}
        {visualKey === "pipe_door" && (
          <>
            <Rect
              x={8}
              y={10}
              width={48}
              height={44}
              rx={4}
              fill={`url(#${gradId})`}
              stroke="#1e3a8a"
              strokeWidth={2}
            />
            <Rect x={14} y={16} width={15} height={32} rx={2} fill="#dbeafe" />
            <Rect x={35} y={16} width={15} height={32} rx={2} fill="#dbeafe" />
            <Rect x={27} y={50} width={10} height={6} fill="#10b981" />
          </>
        )}
        {visualKey === "pipe_box" && (
          <>
            <Rect
              x={10}
              y={16}
              width={44}
              height={32}
              rx={4}
              fill={`url(#${gradId})`}
              stroke="#1e3a8a"
              strokeWidth={2}
            />
            <Rect x={17} y={23} width={30} height={18} rx={2} fill="#f8fafc" />
            <Line
              x1={10}
              y1={16}
              x2={17}
              y2={23}
              stroke="#93c5fd"
              strokeWidth={1.5}
            />
          </>
        )}
      </Svg>
    );
  }

  // 5. Hardware Artworks (Step 6)
  if (visualKey === "hw_bearing") {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Rect
          x={10}
          y={18}
          width={44}
          height={20}
          rx={5}
          fill="#334155"
          stroke="#0f172a"
          strokeWidth={1.8}
        />
        <Circle
          cx={23}
          cy={40}
          r={10}
          fill="#38bdf8"
          stroke="#0284c7"
          strokeWidth={2.5}
        />
        <Circle cx={23} cy={40} r={4} fill="#fbbf24" />
        <Circle
          cx={43}
          cy={40}
          r={10}
          fill="#38bdf8"
          stroke="#0284c7"
          strokeWidth={2.5}
        />
        <Circle cx={43} cy={40} r={4} fill="#fbbf24" />
      </Svg>
    );
  }

  if (visualKey === "hw_lock") {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Rect
          x={18}
          y={10}
          width={28}
          height={44}
          rx={6}
          fill="#475569"
          stroke="#1e293b"
          strokeWidth={2}
        />
        <Rect x={24} y={16} width={16} height={12} rx={3} fill="#fbbf24" />
        <Circle cx={32} cy={38} r={5} fill="#f59e0b" />
        <Rect x={30} y={40} width={4} height={9} rx={1} fill="#0f172a" />
      </Svg>
    );
  }

  if (visualKey === "hw_gasket") {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Path
          d="M14 48 H50 V38 H38 V16 C38 11 26 11 26 16 V38 H14 Z"
          fill="#0d9488"
          stroke="#115e59"
          strokeWidth={2}
        />
        <Circle cx={32} cy={22} r={4} fill="#99f6e4" />
      </Svg>
    );
  }

  if (visualKey === "hw_wool") {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Rect
          x={10}
          y={40}
          width={44}
          height={10}
          rx={2}
          fill="#475569"
          stroke="#1e293b"
          strokeWidth={1.5}
        />
        <Line x1={18} y1={40} x2={14} y2={16} stroke="#f59e0b" strokeWidth={3} strokeLinecap="round" />
        <Line x1={25} y1={40} x2={23} y2={14} stroke="#fbbf24" strokeWidth={3} strokeLinecap="round" />
        <Line x1={32} y1={40} x2={32} y2={12} stroke="#f59e0b" strokeWidth={3} strokeLinecap="round" />
        <Line x1={39} y1={40} x2={41} y2={14} stroke="#fbbf24" strokeWidth={3} strokeLinecap="round" />
        <Line x1={46} y1={40} x2={50} y2={16} stroke="#f59e0b" strokeWidth={3} strokeLinecap="round" />
      </Svg>
    );
  }

  if (visualKey === "hw_screw") {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Rect
          x={18}
          y={10}
          width={28}
          height={10}
          rx={4}
          fill="#64748b"
          stroke="#1e293b"
          strokeWidth={1.8}
        />
        <Path
          d="M27 20 H37 L34 54 H30 Z"
          fill="#cbd5e1"
          stroke="#334155"
          strokeWidth={1.5}
        />
        <Line x1={25} y1={27} x2={39} y2={24} stroke="#0284c7" strokeWidth={2.5} />
        <Line x1={26} y1={35} x2={38} y2={32} stroke="#0284c7" strokeWidth={2.5} />
        <Line x1={27} y1={43} x2={37} y2={40} stroke="#0284c7" strokeWidth={2.5} />
      </Svg>
    );
  }

  // Fallback colorful workshop badge icon
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect
        x={10}
        y={10}
        width={44}
        height={44}
        rx={12}
        fill={primaryColor}
        fillOpacity={0.2}
        stroke={secondaryColor}
        strokeWidth={2}
      />
      <Circle cx={32} cy={32} r={12} fill={primaryColor} />
    </Svg>
  );
};
