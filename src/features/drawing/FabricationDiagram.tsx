import { computeDiagramLayout, DiagramInput } from "@/core/domain/diagramSvg";
import React, { useMemo } from "react";
import { View } from "react-native";
import Svg, { G, Line, Rect, Text as SvgText } from "react-native-svg";

interface FabricationDiagramProps extends DiagramInput {
  displayWidth?: number;
  displayHeight?: number;
}

/**
 * Interactive/preview 2D colorful elevation drawing rendered with react-native-svg.
 */
export const FabricationDiagram = ({
  displayWidth = 260,
  displayHeight = 200,
  typologySlug,
  widthInches,
  heightInches,
  widthLabel,
  heightLabel,
  finishColor,
  includeGrill,
  panelSplitRatio,
  compact,
}: FabricationDiagramProps) => {
  const layout = useMemo(
    () =>
      computeDiagramLayout({
        typologySlug,
        widthInches,
        heightInches,
        widthLabel,
        heightLabel,
        finishColor,
        includeGrill,
        panelSplitRatio,
        compact,
      }),
    [
      typologySlug,
      widthInches,
      heightInches,
      widthLabel,
      heightLabel,
      finishColor,
      includeGrill,
      panelSplitRatio,
      compact,
    ],
  );

  return (
    <View className="items-center justify-center">
      <Svg
        width={displayWidth}
        height={displayHeight}
        viewBox={`0 0 ${layout.viewWidth} ${layout.viewHeight}`}
      >
        {layout.rects.map((r, idx) => (
          <Rect
            key={`rect-${idx}`}
            x={r.x}
            y={r.y}
            width={r.width}
            height={r.height}
            fill={r.fill}
            stroke={r.stroke}
            strokeWidth={r.strokeWidth}
          />
        ))}
        {layout.lines.map((l, idx) => (
          <Line
            key={`line-${idx}`}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            stroke={l.stroke}
            strokeWidth={l.strokeWidth}
            strokeDasharray={l.dashed ? "4,3" : undefined}
          />
        ))}
        {layout.labels.map((lb, idx) => (
          <G
            key={`lbl-${idx}`}
            transform={
              lb.rotateDeg
                ? `rotate(${lb.rotateDeg} ${lb.x} ${lb.y})`
                : undefined
            }
          >
            <SvgText
              x={lb.x}
              y={lb.y}
              fontSize={lb.fontSize}
              fontWeight="bold"
              fill="#2b3d4f"
              textAnchor={lb.anchor ?? "middle"}
            >
              {lb.text}
            </SvgText>
          </G>
        ))}
      </Svg>
    </View>
  );
};
