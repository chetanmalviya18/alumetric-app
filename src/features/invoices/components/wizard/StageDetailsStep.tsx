import {
  GLASS_TYPE_OPTIONS,
  PIPE_DETAIL_VISUAL_OPTIONS,
  WizardVisualOption,
} from "@/core/domain";
import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import * as Haptics from "expo-haptics";
import React from "react";
import { Switch, Text, View } from "react-native";
import { OptionSelectorGrid } from "./OptionSelectorGrid";
import { WizardOptionSvg } from "./WizardOptionSvg";

interface StageDetailsStepProps {
  itemType: string;
  glassType: string;
  includeGrill: boolean;
  pipeDetail: string;
  typologySlug?: string;
  finishColor?: string;
  glassOptions?: readonly WizardVisualOption[];
  pipeOptions?: readonly WizardVisualOption[];
  onChangeGlassType: (value: string) => void;
  onChangeIncludeGrill: (value: boolean) => void;
  onChangePipeDetail: (value: string) => void;
}

export const StageDetailsStep = ({
  itemType,
  glassType,
  includeGrill,
  pipeDetail,
  typologySlug,
  finishColor,
  glassOptions = GLASS_TYPE_OPTIONS,
  pipeOptions = PIPE_DETAIL_VISUAL_OPTIONS,
  onChangeGlassType,
  onChangeIncludeGrill,
  onChangePipeDetail,
}: StageDetailsStepProps) => {
  const lowerType = itemType.toLowerCase();
  const supportsGrill =
    !lowerType.includes("partition") && !lowerType.includes("ventilator");

  const handleToggleGrill = (val: boolean) => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // Ignore on unsupported platforms
    }
    onChangeIncludeGrill(val);
  };

  return (
    <View className="gap-6">
      <OptionSelectorGrid
        key="step-5-glass"
        label="Pick Glass Type (Optional)"
        visualOptions={glassOptions}
        selectedValue={glassType}
        onChange={onChangeGlassType}
        columns={2}
        customPlaceholder="e.g. 8mm Reflective Gold Glass"
      />

      {supportsGrill && (
        <View
          style={IOS_GLASS_SURFACE}
          className="p-4 rounded-3xl flex-row items-center justify-between gap-3"
        >
          <View className="rounded-2xl bg-[#F1F5F9] p-1.5 items-center justify-center">
            <WizardOptionSvg
              visualKey={typologySlug || "window_with_grill"}
              typologySlug={typologySlug || "sliding_18mm_2t"}
              finishColor={finishColor}
              includeGrill={includeGrill}
              size={48}
            />
          </View>
          <View className="flex-1">
            <Text className="text-[15px] font-semibold text-[#0F172A]">
              Add Safety Grill
            </Text>
            <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
              Include inner metal safety bars on this unit
            </Text>
          </View>
          <Switch
            value={includeGrill}
            onValueChange={handleToggleGrill}
            trackColor={{ false: "#E2E8F0", true: "#34C759" }}
            thumbColor="#FFFFFF"
          />
        </View>
      )}

      <OptionSelectorGrid
        key="step-5-pipe"
        label="Pipe / Section Size"
        visualOptions={pipeOptions}
        selectedValue={pipeDetail}
        onChange={onChangePipeDetail}
        columns={2}
        customPlaceholder="e.g. 45mm Heavy Handle Pipe"
      />
    </View>
  );
};
