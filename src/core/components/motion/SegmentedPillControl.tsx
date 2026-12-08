import { CARD_SHADOW } from "@/core/theme/colors";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, ScrollView, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

export interface SegmentOption<T extends string> {
  key: T;
  label: string;
}

interface SegmentedPillControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  selectedKey: T;
  onChange: (key: T) => void;
  scrollable?: boolean;
  compact?: boolean;
}

interface SegmentMeasure {
  x: number;
  width: number;
}

const SLIDE_SPRING = {
  damping: 20,
  stiffness: 260,
  mass: 0.7,
};

export function SegmentedPillControl<T extends string>({
  options,
  selectedKey,
  onChange,
  scrollable = false,
  compact = false,
}: SegmentedPillControlProps<T>) {
  const [measurements, setMeasurements] = useState<
    Record<string, SegmentMeasure>
  >({});

  const pillX = useSharedValue(0);
  const pillW = useSharedValue(0);
  const pillVisible = useSharedValue(0);

  const activeMeasure = measurements[selectedKey];

  useEffect(() => {
    if (!activeMeasure) return;
    if (pillW.value === 0) {
      pillX.value = activeMeasure.x;
      pillW.value = activeMeasure.width;
      pillVisible.value = 1;
      return;
    }
    pillX.value = withSpring(activeMeasure.x, SLIDE_SPRING);
    pillW.value = withSpring(activeMeasure.width, SLIDE_SPRING);
    pillVisible.value = 1;
  }, [activeMeasure, pillVisible, pillW, pillX]);

  const activePillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
    width: pillW.value,
    opacity: pillVisible.value,
  }));

  const handleSegmentLayout = (key: T) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setMeasurements((prev) => {
      const existing = prev[key];
      if (
        existing &&
        Math.abs(existing.x - x) < 0.5 &&
        Math.abs(existing.width - width) < 0.5
      ) {
        return prev;
      }
      return { ...prev, [key]: { x, width } };
    });
  };

  const handleSelect = (key: T) => {
    if (key === selectedKey) return;
    try {
      void Haptics.selectionAsync();
    } catch {
      // Ignore on unsupported devices
    }
    onChange(key);
  };

  const content = (
    <View className="relative flex-row bg-slate-100 border border-slate-200 rounded-full p-1">
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: 4,
            bottom: 4,
            left: 0,
            backgroundColor: "#ffffff",
            borderRadius: 999,
          },
          CARD_SHADOW,
          activePillStyle,
        ]}
      />
      {options.map((opt) => {
        const isActive = opt.key === selectedKey;
        return (
          <Pressable
            key={opt.key}
            onLayout={handleSegmentLayout(opt.key)}
            onPress={() => handleSelect(opt.key)}
            className={`${scrollable ? "px-3.5" : "flex-1 px-2"} ${
              compact ? "py-1.5" : "py-2"
            } items-center justify-center rounded-full`}
          >
            <Text
              numberOfLines={1}
              className={`text-xs font-bold ${
                isActive ? "text-primary" : "text-slate-500"
              }`}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  if (scrollable) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {content}
      </ScrollView>
    );
  }

  return content;
}
