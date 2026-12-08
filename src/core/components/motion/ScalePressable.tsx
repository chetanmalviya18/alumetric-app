import { CARD_SHADOW } from "@/core/theme/colors";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleProp, ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

interface ScalePressableProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  elevated?: boolean;
  haptic?: boolean;
  scaleTo?: number;
  hitSlop?: number;
}

const SPRING_CONFIG = {
  damping: 18,
  stiffness: 320,
  mass: 0.7,
};

const triggerLightHaptic = () => {
  try {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Ignore on platforms without haptics support
  }
};

export const ScalePressable = ({
  children,
  onPress,
  disabled = false,
  className,
  containerClassName,
  style,
  containerStyle,
  elevated = false,
  haptic = true,
  scaleTo = 0.97,
  hitSlop,
}: ScalePressableProps) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    if (disabled) return;
    scale.set(withSpring(scaleTo, SPRING_CONFIG));
  };

  const handlePressOut = () => {
    scale.set(withSpring(1, SPRING_CONFIG));
  };

  const handlePress = () => {
    if (disabled) return;
    if (haptic) {
      triggerLightHaptic();
    }
    onPress?.();
  };

  return (
    <Animated.View
      className={containerClassName}
      style={[containerStyle, animatedStyle]}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        hitSlop={hitSlop}
        className={className}
        style={[elevated ? CARD_SHADOW : undefined, style]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
};
