import * as React from "react";
import { View } from "react-native";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";

interface LogoProps {
  width?: number;
  height?: number;
  showText?: boolean;
}

export const AppLogo = ({
  width = 100,
  height = 100,
  showText = false,
}: LogoProps) => {
  return (
    <View className="items-center justify-center">
      <Svg width={width} height={height} viewBox="0 0 100 100" fill="none">
        <Defs>
          <LinearGradient id="grad" x1="0" y1="0" x2="100" y2="100">
            <Stop offset="0" stopColor="#374d61" />
            <Stop offset="1" stopColor="#2b3d4f" />
          </LinearGradient>
        </Defs>

        {/* Background Container (Rounded Square) */}
        <Rect x="5" y="5" width="90" height="90" rx="22" fill="url(#grad)" />

        {/* Inner Border (Subtle Detail) */}
        <Rect
          x="5"
          y="5"
          width="90"
          height="90"
          rx="22"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="2"
        />

        {/* The 'A' / Caliper Shape */}
        <Path
          d="M50 25L25 75H38L44 62H56L62 75H75L50 25Z"
          fill="white"
          stroke="#2b3d4f"
          strokeWidth="1"
        />

        {/* The 'Metric' Crossbar (Ruler Markings) */}
        <Rect x="42" y="58" width="16" height="4" rx="1" fill="#2b3d4f" />

        {/* Precision Dot (The 'Pro' element) */}
        <Circle
          cx="50"
          cy="40"
          r="3"
          fill="#ef4444"
          stroke="white"
          strokeWidth="1"
        />
      </Svg>
    </View>
  );
};
