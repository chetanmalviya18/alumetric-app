import {
  BEARING_OPTIONS,
  GASKET_OPTIONS,
  GasketType,
  ItemHardwareSpec,
  LOCK_OPTIONS,
} from "@/core/domain";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import {
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface StageHardwareStepProps {
  hardware: ItemHardwareSpec;
  onChange: (updated: ItemHardwareSpec) => void;
}

interface ChipGroupProps {
  title: string;
  options: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
}

const ChipGroup = ({ title, options, selected, onSelect }: ChipGroupProps) => (
  <View className="bg-white p-4 rounded-xl border border-slate-200">
    <Text className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">
      {title}
    </Text>
    <View className="flex-row flex-wrap gap-2">
      {options.map((option) => {
        const active = selected.toLowerCase() === option.toLowerCase();
        return (
          <TouchableOpacity
            key={option}
            onPress={() => onSelect(option)}
            activeOpacity={0.75}
            className={`px-3.5 py-2.5 rounded-lg border ${
              active
                ? "bg-primary border-primary"
                : "bg-slate-50 border-slate-200"
            }`}
          >
            <Text
              className={`text-xs font-bold ${
                active ? "text-white" : "text-slate-700"
              }`}
            >
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  </View>
);

export const StageHardwareStep = ({
  hardware,
  onChange,
}: StageHardwareStepProps) => {
  const updateScrewCount = (next: number) => {
    const safeCount = Math.max(0, Math.floor(Number.isFinite(next) ? next : 0));
    onChange({ ...hardware, screwCount: safeCount });
  };

  return (
    <View className="gap-4">
      <ChipGroup
        title="Bearing / Roller"
        options={BEARING_OPTIONS}
        selected={hardware.bearing}
        onSelect={(bearing) => onChange({ ...hardware, bearing })}
      />

      <ChipGroup
        title="Lock Type"
        options={LOCK_OPTIONS}
        selected={hardware.lock}
        onSelect={(lock) => onChange({ ...hardware, lock })}
      />

      {/* Gasket: EPDM / Nylon / None */}
      <View className="bg-white p-4 rounded-xl border border-slate-200">
        <Text className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">
          Gasket Material
        </Text>
        <View className="flex-row gap-2">
          {GASKET_OPTIONS.map((gasket: GasketType) => {
            const active = hardware.gasket === gasket;
            return (
              <TouchableOpacity
                key={gasket}
                onPress={() => onChange({ ...hardware, gasket })}
                activeOpacity={0.75}
                className={`flex-1 py-3 rounded-xl border items-center justify-center ${
                  active
                    ? "bg-primary border-primary"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <Text
                  className={`text-sm font-bold ${
                    active ? "text-white" : "text-slate-700"
                  }`}
                >
                  {gasket}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Wool Pile & Screw Count */}
      <View className="bg-white p-4 rounded-xl border border-slate-200 gap-4">
        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-4">
            <Text className="text-sm font-bold text-slate-900">Wool Pile</Text>
            <Text className="text-xs text-slate-400">
              Include weather-seal wool pile strip
            </Text>
          </View>
          <Switch
            value={hardware.woolPile}
            onValueChange={(woolPile) => onChange({ ...hardware, woolPile })}
            trackColor={{ false: "#cbd5e1", true: "#2b3d4f" }}
            thumbColor="white"
          />
        </View>

        <View className="h-px bg-slate-100" />

        <View className="flex-row items-center justify-between">
          <View className="flex-1 pr-4">
            <Text className="text-sm font-bold text-slate-900">
              Screw Count
            </Text>
            <Text className="text-xs text-slate-400">
              Total screws required for assembly
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => updateScrewCount(hardware.screwCount - 1)}
              className="h-10 w-10 rounded-lg bg-slate-100 items-center justify-center"
            >
              <MaterialIcons name="remove" size={20} color="#2b3d4f" />
            </TouchableOpacity>

            <TextInput
              className="w-16 h-10 bg-slate-50 border border-slate-200 rounded-lg text-center font-bold text-base text-primary"
              keyboardType="number-pad"
              value={String(hardware.screwCount)}
              onChangeText={(text) => {
                const digits = text.replace(/\D/g, "");
                updateScrewCount(digits ? parseInt(digits, 10) : 0);
              }}
            />

            <TouchableOpacity
              onPress={() => updateScrewCount(hardware.screwCount + 1)}
              className="h-10 w-10 rounded-lg bg-primary items-center justify-center"
            >
              <MaterialIcons name="add" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
};
