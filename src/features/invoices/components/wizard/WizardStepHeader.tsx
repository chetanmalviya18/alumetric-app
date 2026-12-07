import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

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
    <View className="bg-white border-b border-slate-200 px-4 pt-3 pb-4">
      <View className="flex-row items-center justify-between mb-3">
        <TouchableOpacity
          onPress={onBack}
          hitSlop={8}
          className="flex-row items-center gap-1 py-1 pr-2"
        >
          <MaterialIcons name="arrow-back-ios" size={18} color="#2b3d4f" />
          <Text className="text-sm font-bold text-primary">
            {currentStep === 1 ? "Close" : "Back"}
          </Text>
        </TouchableOpacity>

        <Text className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
          Step {currentStep} of {totalSteps}
        </Text>

        {itemCount > 0 && currentStep < totalSteps && onJumpToPreview ? (
          <TouchableOpacity
            onPress={onJumpToPreview}
            className="bg-primary/10 px-3 py-1 rounded-full"
          >
            <Text className="text-xs font-bold text-primary">
              Preview ({itemCount})
            </Text>
          </TouchableOpacity>
        ) : (
          <View className="w-16" />
        )}
      </View>

      {/* Step Progress Track */}
      <View className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden mb-3">
        <View
          className="h-full bg-primary rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </View>

      <Text className="text-xl font-extrabold text-primary tracking-tight">
        {title}
      </Text>
      {subtitle ? (
        <Text className="text-xs font-medium text-slate-500 mt-0.5">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
};
