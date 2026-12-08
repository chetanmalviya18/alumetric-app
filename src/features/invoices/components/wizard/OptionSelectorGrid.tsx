import { ScalePressable } from "@/core/components/motion";
import { WizardVisualOption } from "@/core/domain/wizardCatalog";
import { IOS_CARD_SHADOW } from "@/core/theme/colors";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Text, TextInput, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { WizardOptionSvg } from "./WizardOptionSvg";

interface OptionSelectorGridProps {
  label?: string;
  options?: readonly string[];
  visualOptions?: readonly WizardVisualOption[];
  renderThumbnail?: (
    option: WizardVisualOption,
    isSelected: boolean,
  ) => React.ReactNode;
  selectedValue: string;
  onChange: (value: string) => void;
  allowCustom?: boolean;
  customPlaceholder?: string;
  iconName?:
    | keyof typeof MaterialIcons.glyphMap
    | keyof typeof Ionicons.glyphMap;
  columns?: 1 | 2;
}

const mapPlainIcon = (
  iconName?:
    | keyof typeof MaterialIcons.glyphMap
    | keyof typeof Ionicons.glyphMap,
): keyof typeof Ionicons.glyphMap => {
  if (iconName === "layers") return "layers-outline";
  if (iconName === "meeting-room") return "home-outline";
  return "ellipse-outline";
};

export const OptionSelectorGrid = ({
  label,
  options = [],
  visualOptions,
  renderThumbnail,
  selectedValue,
  onChange,
  allowCustom = true,
  customPlaceholder = "Enter your own name...",
  iconName,
  columns = 1,
}: OptionSelectorGridProps) => {
  const normalizedSelected = selectedValue.trim().toLowerCase();
  const activeValues = visualOptions
    ? visualOptions.map((item) => item.value)
    : options;

  const matchesPredefined = activeValues.some(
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

  const unselectedPlainIcon = mapPlainIcon(iconName);

  return (
    <View>
      {label ? (
        <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#6C6C70] px-1 mb-2.5">
          {label}
        </Text>
      ) : null}

      <View
        className={columns === 2 ? "flex-row flex-wrap justify-between" : ""}
      >
        {visualOptions
          ? visualOptions.map((option) => {
              const isSelected =
                !isCustomSelected &&
                option.value.toLowerCase() === normalizedSelected;
              const isTwoCol = columns === 2;

              return (
                <ScalePressable
                  key={option.value}
                  onPress={() => handleSelectOption(option.value)}
                  scaleTo={0.965}
                  containerClassName={isTwoCol ? "w-[48.5%] mb-3" : "w-full mb-3"}
                  style={[
                    IOS_CARD_SHADOW,
                    isSelected
                      ? {
                          backgroundColor: "#E8EEF3",
                          borderColor: "#2b3d4f",
                          borderWidth: 2,
                        }
                      : {
                          backgroundColor: "#FCFDFE",
                          borderColor: "#E2E8F0",
                          borderWidth: 1,
                        },
                  ]}
                  className={
                    isTwoCol
                      ? "p-3.5 rounded-3xl"
                      : "p-3.5 rounded-3xl flex-row items-center gap-3.5"
                  }
                >
                  {isTwoCol ? (
                    <>
                      <View className="flex-row items-start justify-between mb-2.5">
                        <View
                          style={{
                            backgroundColor: isSelected ? "#FFFFFF" : "#F1F5F9",
                          }}
                          className="rounded-2xl p-1.5 items-center justify-center"
                        >
                          {renderThumbnail ? (
                            renderThumbnail(option, isSelected)
                          ) : (
                            <WizardOptionSvg
                              visualKey={option.visualKey}
                              typologySlug={option.typologySlug}
                              primaryColor={option.primaryColor}
                              secondaryColor={option.secondaryColor}
                              size={52}
                            />
                          )}
                        </View>
                        <View className="items-end gap-1">
                          <Ionicons
                            name={
                              isSelected
                                ? "checkmark-circle"
                                : "ellipse-outline"
                            }
                            size={21}
                            color={isSelected ? "#2b3d4f" : "#C7C7CC"}
                          />
                          {option.badge ? (
                            <View
                              style={{
                                backgroundColor: isSelected
                                  ? "#2b3d4f"
                                  : "#E5E5EA",
                              }}
                              className="px-2 py-0.5 rounded-full"
                            >
                              <Text
                                className={`text-[10px] font-bold ${
                                  isSelected ? "text-white" : "text-[#3C3C43]"
                                }`}
                              >
                                {option.badge}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                      <Text
                        numberOfLines={2}
                        className={`text-[14px] font-bold leading-snug ${
                          isSelected ? "text-[#2b3d4f]" : "text-black"
                        }`}
                      >
                        {option.label}
                      </Text>
                      {option.subtitle ? (
                        <Text
                          numberOfLines={1}
                          className="text-[11px] font-medium text-[#6C6C70] mt-0.5"
                        >
                          {option.subtitle}
                        </Text>
                      ) : null}
                    </>
                  ) : (
                    <>
                      <View
                        style={{
                          backgroundColor: isSelected ? "#FFFFFF" : "#F2F2F7",
                        }}
                        className="rounded-2xl p-1.5 items-center justify-center"
                      >
                        {renderThumbnail ? (
                          renderThumbnail(option, isSelected)
                        ) : (
                          <WizardOptionSvg
                            visualKey={option.visualKey}
                            typologySlug={option.typologySlug}
                            primaryColor={option.primaryColor}
                            secondaryColor={option.secondaryColor}
                            size={50}
                          />
                        )}
                      </View>
                      <View className="flex-1 pr-1">
                        <View className="flex-row items-center gap-2 flex-wrap">
                          <Text
                            numberOfLines={2}
                            className={`text-[14px] font-bold ${
                              isSelected ? "text-[#2b3d4f]" : "text-black"
                            }`}
                          >
                            {option.label}
                          </Text>
                          {option.badge ? (
                            <View
                              style={{
                                backgroundColor: isSelected
                                  ? "#2b3d4f"
                                  : "#E5E5EA",
                              }}
                              className="px-2 py-0.5 rounded-full"
                            >
                              <Text
                                className={`text-[10px] font-bold ${
                                  isSelected ? "text-white" : "text-[#3C3C43]"
                                }`}
                              >
                                {option.badge}
                              </Text>
                            </View>
                          ) : null}
                        </View>
                        {option.subtitle ? (
                          <Text
                            numberOfLines={1}
                            className="text-[12px] font-medium text-[#6C6C70] mt-0.5"
                          >
                            {option.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      <Ionicons
                        name={
                          isSelected ? "checkmark-circle" : "chevron-forward"
                        }
                        size={21}
                        color={isSelected ? "#2b3d4f" : "#C7C7CC"}
                      />
                    </>
                  )}
                </ScalePressable>
              );
            })
          : options.map((option) => {
              const isSelected =
                !isCustomSelected &&
                option.toLowerCase() === normalizedSelected;

              return (
                <ScalePressable
                  key={option}
                  onPress={() => handleSelectOption(option)}
                  scaleTo={0.97}
                  containerClassName={
                    columns === 2 ? "w-[48.5%] mb-3" : "w-full mb-3"
                  }
                  style={[
                    IOS_CARD_SHADOW,
                    isSelected
                      ? {
                          backgroundColor: "#E8EEF3",
                          borderColor: "#2b3d4f",
                          borderWidth: 2,
                        }
                      : {
                          backgroundColor: "#FCFDFE",
                          borderColor: "#E2E8F0",
                          borderWidth: 1,
                        },
                  ]}
                  className="p-4 rounded-3xl flex-row items-center justify-between"
                >
                  <View className="flex-row items-center gap-3 flex-1 pr-1">
                    <Ionicons
                      name={isSelected ? "checkmark-circle" : unselectedPlainIcon}
                      size={20}
                      color={isSelected ? "#2b3d4f" : "#8E8E93"}
                    />
                    <Text
                      numberOfLines={2}
                      className={`text-[14px] font-semibold flex-1 ${
                        isSelected ? "text-[#2b3d4f]" : "text-black"
                      }`}
                    >
                      {option}
                    </Text>
                  </View>
                </ScalePressable>
              );
            })}

        {allowCustom && (
          <ScalePressable
            onPress={handleSelectCustom}
            scaleTo={0.97}
            containerClassName={
              columns === 2 ? "w-[48.5%] mb-3" : "w-full mb-3"
            }
            style={[
              IOS_CARD_SHADOW,
              { borderStyle: "dashed" },
              isCustomSelected
                ? {
                    backgroundColor: "#E8EEF3",
                    borderColor: "#2b3d4f",
                    borderWidth: 2,
                  }
                : {
                    backgroundColor: "#FCFDFE",
                    borderColor: "#CBD5E1",
                    borderWidth: 1.5,
                  },
            ]}
            className="p-4 rounded-3xl flex-row items-center justify-between"
          >
            <View className="flex-row items-center gap-3 flex-1 pr-2">
              <Ionicons
                name="create-outline"
                size={20}
                color={isCustomSelected ? "#2b3d4f" : "#6C6C70"}
              />
              <Text className="text-[14px] font-semibold text-[#2b3d4f]">
                Other (Type Own)
              </Text>
            </View>
            {isCustomSelected && (
              <Ionicons name="checkmark-circle" size={19} color="#2b3d4f" />
            )}
          </ScalePressable>
        )}
      </View>

      {allowCustom && isCustomSelected && (
        <Animated.View entering={FadeInDown.duration(180)} className="mt-2">
          <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#6C6C70] px-1 mb-1.5">
            Custom Name
          </Text>
          <TextInput
            className="w-full bg-white border border-[#C6C6C8] rounded-2xl px-4 h-12 text-[15px] font-semibold text-black"
            placeholder={customPlaceholder}
            placeholderTextColor="#8E8E93"
            value={selectedValue}
            onChangeText={onChange}
          />
        </Animated.View>
      )}
    </View>
  );
};
