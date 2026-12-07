import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface OptionSelectorGridProps {
  label?: string;
  options: readonly string[];
  selectedValue: string;
  onChange: (value: string) => void;
  allowCustom?: boolean;
  customPlaceholder?: string;
  iconName?: keyof typeof MaterialIcons.glyphMap;
  columns?: 1 | 2;
}

export const OptionSelectorGrid = ({
  label,
  options,
  selectedValue,
  onChange,
  allowCustom = true,
  customPlaceholder = "Enter custom value...",
  iconName = "check-box-outline-blank",
  columns = 1,
}: OptionSelectorGridProps) => {
  const normalizedSelected = selectedValue.trim().toLowerCase();
  const matchesPredefined = options.some(
    (opt) => opt.toLowerCase() === normalizedSelected,
  );
  const [customActive, setCustomActive] = useState(() =>
    Boolean(selectedValue.trim() && !matchesPredefined),
  );

  const isCustomSelected =
    customActive || (Boolean(selectedValue.trim()) && !matchesPredefined);

  const handleSelectOption = (option: string) => {
    setCustomActive(false);
    onChange(option);
  };

  const handleSelectCustom = () => {
    setCustomActive(true);
    if (matchesPredefined) {
      onChange("");
    }
  };

  return (
    <View>
      {label ? (
        <Text className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">
          {label}
        </Text>
      ) : null}

      <View
        className={
          columns === 2 ? "flex-row flex-wrap justify-between gap-y-3" : "gap-3"
        }
      >
        {options.map((option) => {
          const isSelected =
            !isCustomSelected && option.toLowerCase() === normalizedSelected;

          return (
            <TouchableOpacity
              key={option}
              onPress={() => handleSelectOption(option)}
              activeOpacity={0.75}
              className={`${
                columns === 2 ? "w-[48.5%]" : "w-full"
              } p-4 rounded-xl border flex-row items-center justify-between ${
                isSelected
                  ? "bg-primary border-primary shadow-sm"
                  : "bg-white border-slate-200"
              }`}
            >
              <View className="flex-row items-center gap-3 flex-1 pr-2">
                <MaterialIcons
                  name={isSelected ? "check-circle" : iconName}
                  size={20}
                  color={isSelected ? "#ffffff" : "#64748b"}
                />
                <Text
                  numberOfLines={2}
                  className={`text-sm font-bold flex-1 ${
                    isSelected ? "text-white" : "text-slate-800"
                  }`}
                >
                  {option}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}

        {allowCustom && (
          <TouchableOpacity
            onPress={handleSelectCustom}
            activeOpacity={0.75}
            className={`${
              columns === 2 ? "w-[48.5%]" : "w-full"
            } p-4 rounded-xl border border-dashed flex-row items-center justify-between ${
              isCustomSelected
                ? "bg-primary/5 border-primary"
                : "bg-white border-slate-300"
            }`}
          >
            <View className="flex-row items-center gap-3 flex-1 pr-2">
              <MaterialIcons
                name="edit"
                size={20}
                color={isCustomSelected ? "#2b3d4f" : "#64748b"}
              />
              <Text className="text-sm font-bold text-primary">
                Other (Custom)
              </Text>
            </View>
            {isCustomSelected && (
              <MaterialIcons name="check-circle" size={18} color="#2b3d4f" />
            )}
          </TouchableOpacity>
        )}
      </View>

      {allowCustom && isCustomSelected && (
        <View className="mt-4">
          <Text className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">
            Custom Entry
          </Text>
          <TextInput
            className="w-full bg-white border border-slate-300 rounded-xl px-4 h-12 text-base font-semibold text-slate-900"
            placeholder={customPlaceholder}
            placeholderTextColor="#9ca3af"
            value={selectedValue}
            onChangeText={onChange}
          />
        </View>
      )}
    </View>
  );
};
