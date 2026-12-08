import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

interface AnimatedProgressBarProps {
  percent: number;
  height?: number;
  fillColor?: string;
  trackColor?: string;
}

export const AnimatedProgressBar = ({
  percent,
  height = 6,
  fillColor = "#059669",
  trackColor = "#f1f5f9",
}: AnimatedProgressBarProps) => {
  const clamped = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0));
  const widthPct = useSharedValue(clamped);

  useEffect(() => {
    widthPct.value = withTiming(clamped, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });
  }, [clamped, widthPct]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${widthPct.value}%`,
  }));

  return (
    <View
      style={{
        height,
        backgroundColor: trackColor,
        borderRadius: 999,
        overflow: "hidden",
        width: "100%",
      }}
    >
      <Animated.View
        style={[
          {
            height: "100%",
            backgroundColor: fillColor,
            borderRadius: 999,
          },
          fillStyle,
        ]}
      />
    </View>
  );
};
