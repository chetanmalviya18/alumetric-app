import { STANDARD_PARTICULARS } from "@/core/domain";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { FlatList, Modal, Text, TouchableOpacity, View } from "react-native";

interface ParticularPickerProps {
  visible: boolean;
  selectedValue: string;
  isCustomSelected?: boolean;
  options?: readonly string[];
  title?: string;
  iconName?: keyof typeof MaterialIcons.glyphMap;
  customLabel?: string;
  customSubtitle?: string;
  onSelect: (value: string) => void;
  onSelectCustom: () => void;
  onClose: () => void;
}

const ParticularPicker = ({
  visible,
  selectedValue,
  isCustomSelected = false,
  options = STANDARD_PARTICULARS,
  title = "Select Particular",
  iconName = "window",
  customLabel = "Other (Custom)",
  customSubtitle = "Type a custom item description",
  onSelect,
  onSelectCustom,
  onClose,
}: ParticularPickerProps) => {
  const normalizedSelected = selectedValue.trim().toLowerCase();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl max-h-[75%] p-6">
          <View className="flex-row justify-between items-center mb-4">
            <Text className="text-xl font-bold text-primary">{title}</Text>
            <TouchableOpacity
              onPress={onClose}
              className="p-2 bg-slate-100 rounded-full"
            >
              <MaterialIcons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={options}
            keyExtractor={(item) => item}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const isSelected =
                !isCustomSelected && normalizedSelected === item.toLowerCase();

              return (
                <TouchableOpacity
                  onPress={() => {
                    onSelect(item);
                    onClose();
                  }}
                  className={`p-4 border-b border-slate-100 flex-row items-center justify-between rounded-xl ${
                    isSelected ? "bg-slate-50" : ""
                  }`}
                >
                  <View className="flex-row items-center gap-3 flex-1 pr-3">
                    <View
                      className={`h-9 w-9 rounded-full items-center justify-center ${
                        isSelected ? "bg-primary" : "bg-slate-100"
                      }`}
                    >
                      <MaterialIcons
                        name={iconName}
                        size={18}
                        color={isSelected ? "#ffffff" : "#64748b"}
                      />
                    </View>
                    <Text
                      className={`text-base flex-1 ${
                        isSelected
                          ? "font-bold text-primary"
                          : "font-semibold text-slate-800"
                      }`}
                    >
                      {item}
                    </Text>
                  </View>

                  {isSelected && (
                    <MaterialIcons
                      name="check-circle"
                      size={22}
                      color="#2b3d4f"
                    />
                  )}
                </TouchableOpacity>
              );
            }}
            ListFooterComponent={
              <TouchableOpacity
                onPress={() => {
                  onSelectCustom();
                  onClose();
                }}
                className={`p-4 mt-2 border border-dashed rounded-xl flex-row items-center justify-between ${
                  isCustomSelected
                    ? "border-primary bg-slate-50"
                    : "border-slate-300"
                }`}
              >
                <View className="flex-row items-center gap-3 flex-1 pr-3">
                  <View
                    className={`h-9 w-9 rounded-full items-center justify-center ${
                      isCustomSelected ? "bg-primary" : "bg-slate-100"
                    }`}
                  >
                    <MaterialIcons
                      name="edit"
                      size={18}
                      color={isCustomSelected ? "#ffffff" : "#64748b"}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-base font-bold text-primary">
                      {customLabel}
                    </Text>
                    <Text className="text-xs text-slate-400">
                      {customSubtitle}
                    </Text>
                  </View>
                </View>

                {isCustomSelected && (
                  <MaterialIcons
                    name="check-circle"
                    size={22}
                    color="#2b3d4f"
                  />
                )}
              </TouchableOpacity>
            }
          />
        </View>
      </View>
    </Modal>
  );
};

export default ParticularPicker;
