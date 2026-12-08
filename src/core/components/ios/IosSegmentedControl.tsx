import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import { LayoutChangeEvent, Pressable, ScrollView, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

export interface IosSegmentOption<T extends string> {
  key: T;
  label: string;
}

interface IosSegmentedControlProps<T extends string> {
  options: readonly IosSegmentOption<T>[];
  selectedKey: T;
  onChange: (key: T) => void;
  scrollable?: boolean;
  compact?: boolean;
}

interface Measure {
  x: number;
  width: number;
}

const IOS_SPRING = {
  damping: 22,
  stiffness: 290,
  mass: 0.7,
};

export function IosSegmentedControl<T extends string>({
  options,
  selectedKey,
  onChange,
  scrollable = false,
  compact = false,
}: IosSegmentedControlProps<T>) {
  const [measures, setMeasures] = useState<Record<string, Measure>>({});
  const pillX = useSharedValue(0);
  const pillW = useSharedValue(0);
  const pillVisible = useSharedValue(0);

  const active = measures[selectedKey];

  useEffect(() => {
    if (!active) return;
    if (pillW.value === 0) {
      pillX.set(active.x);
      pillW.set(active.width);
      pillVisible.set(1);
      return;
    }
    pillX.set(withSpring(active.x, IOS_SPRING));
    pillW.set(withSpring(active.width, IOS_SPRING));
    pillVisible.set(1);
  }, [active, pillVisible, pillW, pillX]);

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
    width: pillW.value,
    opacity: pillVisible.value,
  }));

  const handleLayout = (key: T) => (event: LayoutChangeEvent) => {
    const { x, width } = event.nativeEvent.layout;
    setMeasures((prev) => {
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

  const handlePress = (key: T) => {
    if (key === selectedKey) return;
    try {
      void Haptics.selectionAsync();
    } catch {
      // Ignore when unsupported
    }
    onChange(key);
  };

  const body = (
    <View
      style={{
        backgroundColor: "rgba(43, 61, 79, 0.08)",
        borderRadius: 999,
        borderWidth: 1,
        borderColor: "rgba(255, 255, 255, 0.72)",
        padding: 3.5,
      }}
      className="relative flex-row"
    >
      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            top: 3.5,
            bottom: 3.5,
            left: 0,
            backgroundColor: "#FFFFFF",
            borderRadius: 999,
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.98)",
            shadowColor: "#1e2b38",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12,
            shadowRadius: 6,
            elevation: 3,
          },
          pillStyle,
        ]}
      />
      {options.map((opt) => {
        const isActive = opt.key === selectedKey;
        return (
          <Pressable
            key={opt.key}
            onLayout={handleLayout(opt.key)}
            onPress={() => handlePress(opt.key)}
            className={`${scrollable ? "px-4" : "flex-1 px-2"} ${
              compact ? "py-1.5" : "py-2"
            } items-center justify-center rounded-full`}
          >
            <Text
              numberOfLines={1}
              className={`text-[12px] font-semibold ${
                isActive ? "text-[#0F172A]" : "text-[#5E6B7A]"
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
        {body}
      </ScrollView>
    );
  }

  return body;
}
