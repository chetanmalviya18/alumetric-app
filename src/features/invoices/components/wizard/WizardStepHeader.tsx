import { AnimatedProgressBar, ScalePressable } from "@/core/components/motion";
import { IOS_GLASS_PILL } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

interface WizardStepHeaderProps {
  currentStep: number;
  totalSteps?: number;
  title: string;
  subtitle?: string;
  itemCount: number;
  onBack: () => void;
  onJumpToPreview?: () => void;
}

export const WizardStepHeader = ({
  currentStep,
  totalSteps = 8,
  title,
  subtitle,
  itemCount,
  onBack,
  onJumpToPreview,
}: WizardStepHeaderProps) => {
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((currentStep / totalSteps) * 100)),
  );

  return (
    <View className="px-4 pt-2 pb-3.5">
      <View className="flex-row items-center justify-between mb-3">
        <ScalePressable
          onPress={onBack}
          hitSlop={8}
          style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
          className="flex-row items-center pl-2.5 pr-3.5 py-2 rounded-full"
        >
          <Ionicons name="chevron-back" size={20} color="#2b3d4f" />
          <Text className="text-[14px] font-semibold text-[#2b3d4f] ml-0.5">
            {currentStep === 1 ? "Close" : "Back"}
          </Text>
        </ScalePressable>

        <Text className="text-[11px] font-bold uppercase tracking-widest text-[#5E6B7A]">
          Step {currentStep} of {totalSteps}
        </Text>

        {itemCount > 0 && currentStep < totalSteps && onJumpToPreview ? (
          <ScalePressable
            onPress={onJumpToPreview}
            style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
            className="px-3.5 py-2 rounded-full items-center"
          >
            <Text className="text-[12px] font-semibold text-[#2b3d4f]">
              Preview ({itemCount})
            </Text>
          </ScalePressable>
        ) : (
          <View className="min-w-[76px]" />
        )}
      </View>

      <View className="mb-3">
        <AnimatedProgressBar
          percent={progressPercent}
          height={6}
          fillColor="#2b3d4f"
          trackColor="rgba(43, 61, 79, 0.1)"
        />
      </View>

      <Text
        style={{ letterSpacing: -0.6 }}
        className="text-[28px] font-extrabold text-[#0F172A] leading-tight"
      >
        {title}
      </Text>
      {subtitle ? (
        <Text className="text-[13px] font-medium text-[#5E6B7A] mt-0.5">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
};
