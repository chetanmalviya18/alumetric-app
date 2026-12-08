import { ScalePressable } from "@/core/components/motion";
import {
  BEARING_OPTIONS,
  GASKET_OPTIONS,
  GasketType,
  ItemHardwareSpec,
  LOCK_OPTIONS,
} from "@/core/domain";
import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { WizardOptionSvg } from "./WizardOptionSvg";

interface StageHardwareStepProps {
  itemType?: string;
  hardware: ItemHardwareSpec;
  onChange: (updated: ItemHardwareSpec) => void;
}

interface ChipGroupProps {
  title: string;
  subtitle?: string;
  visualKey: string;
  options: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
}

const ChipGroup = ({
  title,
  subtitle,
  visualKey,
  options,
  selected,
  onSelect,
}: ChipGroupProps) => (
  <View
    style={IOS_GLASS_SURFACE}
    className="p-4 rounded-3xl"
  >
    <View className="flex-row items-center gap-3 mb-3">
      <View className="rounded-2xl bg-[#F1F5F9] p-1.5">
        <WizardOptionSvg visualKey={visualKey} size={34} />
      </View>
      <View className="flex-1">
        <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-[12px] text-[#8E8E93] mt-0.5">{subtitle}</Text>
        ) : null}
      </View>
    </View>
    <View className="flex-row flex-wrap gap-2">
      {options.map((option) => {
        const active = selected.toLowerCase() === option.toLowerCase();
        return (
          <ScalePressable
            key={option}
            onPress={() => onSelect(option)}
            scaleTo={0.95}
            style={
              active
                ? {
                    backgroundColor: "#2b3d4f",
                    borderColor: "#2b3d4f",
                    borderWidth: 1,
                  }
                : {
                    backgroundColor: "#F1F5F9",
                    borderColor: "#E2E8F0",
                    borderWidth: 1,
                  }
            }
            className="px-4 py-2 rounded-full"
          >
            <Text
              className={`text-[13px] font-semibold ${
                active ? "text-white" : "text-[#0F172A]"
              }`}
            >
              {option}
            </Text>
          </ScalePressable>
        );
      })}
    </View>
  </View>
);

const getHardwareHint = (itemType = ""): string => {
  const lower = itemType.toLowerCase();
  if (lower.includes("door")) {
    return "Door Hardware — Pick heavy hinges or roller, main handle lock, and rubber seal.";
  }
  if (lower.includes("openable") || lower.includes("casement")) {
    return "Openable Window Hardware — Pick friction stay / hinges, handle lock, and rubber seal.";
  }
  if (lower.includes("partition") || lower.includes("fixed")) {
    return "Frame & Glass Fittings — Pick rubber gasket and fitting screws for fixing.";
  }
  if (lower.includes("ventilator")) {
    return "Ventilator Fittings — Pick clamp/lock if needed and rubber seal.";
  }
  return "Sliding Hardware — Pick smooth track roller, lock type, wool pile brush, and screws.";
};

export const StageHardwareStep = ({
  itemType = "",
  hardware,
  onChange,
}: StageHardwareStepProps) => {
  const updateScrewCount = (next: number) => {
    const safeCount = Math.max(
      0,
      Math.floor(Number.isFinite(next) ? next : 0),
    );
    onChange({ ...hardware, screwCount: safeCount });
  };

  const handleToggleWool = (woolPile: boolean) => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // Ignore on unsupported platforms
    }
    onChange({ ...hardware, woolPile });
  };

  return (
    <View className="gap-4">
      <View className="bg-[#E8EEF3] rounded-2xl px-4 py-3 flex-row items-center gap-2.5">
        <Ionicons name="construct-outline" size={18} color="#2b3d4f" />
        <Text className="text-[12px] font-semibold text-[#2b3d4f] flex-1">
          {getHardwareHint(itemType)}
        </Text>
      </View>

      <ChipGroup
        title="Roller / Bearing"
        subtitle="Wheel or hinge fitting for smooth movement"
        visualKey="hw_bearing"
        options={BEARING_OPTIONS}
        selected={hardware.bearing}
        onSelect={(bearing) => onChange({ ...hardware, bearing })}
      />

      <ChipGroup
        title="Lock Type"
        subtitle="Select lock style for shutter or door"
        visualKey="hw_lock"
        options={LOCK_OPTIONS}
        selected={hardware.lock}
        onSelect={(lock) => onChange({ ...hardware, lock })}
      />

      {/* Rubber Gasket: EPDM / Nylon / None */}
      <View
        style={IOS_GLASS_SURFACE}
        className="p-4 rounded-3xl"
      >
        <View className="flex-row items-center gap-3 mb-3">
          <View className="rounded-2xl bg-[#F1F5F9] p-1.5">
            <WizardOptionSvg visualKey="hw_gasket" size={34} />
          </View>
          <View className="flex-1">
            <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
              Rubber Gasket
            </Text>
            <Text className="text-[12px] text-[#8E8E93] mt-0.5">
              Rubber beading around the glass
            </Text>
          </View>
        </View>
        <View className="flex-row gap-2">
          {GASKET_OPTIONS.map((gasket: GasketType) => {
            const active = hardware.gasket === gasket;
            return (
              <ScalePressable
                key={gasket}
                onPress={() => onChange({ ...hardware, gasket })}
                scaleTo={0.96}
                containerClassName="flex-1"
                style={
                  active
                    ? {
                        backgroundColor: "#2b3d4f",
                        borderColor: "#2b3d4f",
                        borderWidth: 1,
                      }
                    : {
                        backgroundColor: "#F1F5F9",
                        borderColor: "#E2E8F0",
                        borderWidth: 1,
                      }
                }
                className="py-3 rounded-full items-center justify-center"
              >
                <Text
                  className={`text-[14px] font-semibold ${
                    active ? "text-white" : "text-[#0F172A]"
                  }`}
                >
                  {gasket}
                </Text>
              </ScalePressable>
            );
          })}
        </View>
      </View>

      {/* Wool Pile & Screw Count */}
      <View
        style={IOS_GLASS_SURFACE}
        className="p-4 rounded-3xl gap-4"
      >
        <View className="flex-row items-center justify-between gap-3">
          <View className="rounded-2xl bg-[#F1F5F9] p-1.5">
            <WizardOptionSvg visualKey="hw_wool" size={34} />
          </View>
          <View className="flex-1 pr-2">
            <Text className="text-[15px] font-semibold text-[#0F172A]">
              Wool Pile (Brush Strip)
            </Text>
            <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
              Stops dust, wind, and track rattle
            </Text>
          </View>
          <Switch
            value={hardware.woolPile}
            onValueChange={handleToggleWool}
            trackColor={{ false: "#E2E8F0", true: "#34C759" }}
            thumbColor="#FFFFFF"
          />
        </View>

        <View
          style={{
            height: StyleSheet.hairlineWidth,
            backgroundColor: "rgba(43, 61, 79, 0.08)",
          }}
        />

        <View className="flex-row items-center justify-between gap-3">
          <View className="rounded-2xl bg-[#F1F5F9] p-1.5">
            <WizardOptionSvg visualKey="hw_screw" size={34} />
          </View>
          <View className="flex-1 pr-2">
            <Text className="text-[15px] font-semibold text-[#0F172A]">
              Total Screws
            </Text>
            <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
              Fitting screws needed for this unit
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <ScalePressable
              onPress={() => updateScrewCount(hardware.screwCount - 1)}
              scaleTo={0.92}
              className="h-10 w-10 rounded-full bg-[#E8EEF3] items-center justify-center"
            >
              <Ionicons name="remove" size={20} color="#2b3d4f" />
            </ScalePressable>

            <TextInput
              className="w-14 h-10 bg-[#F1F5F9] rounded-full text-center font-bold text-[15px] text-[#0F172A]"
              keyboardType="number-pad"
              value={String(hardware.screwCount)}
              onChangeText={(text) => {
                const digits = text.replace(/\D/g, "");
                updateScrewCount(digits ? parseInt(digits, 10) : 0);
              }}
            />

            <ScalePressable
              onPress={() => updateScrewCount(hardware.screwCount + 1)}
              scaleTo={0.92}
              className="h-10 w-10 rounded-full bg-[#2b3d4f] items-center justify-center"
            >
              <Ionicons name="add" size={20} color="#FFFFFF" />
            </ScalePressable>
          </View>
        </View>
      </View>
    </View>
  );
};
