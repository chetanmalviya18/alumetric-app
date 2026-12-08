import { IOS_GLASS_PILL } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { TextInput, TouchableOpacity, View } from "react-native";

interface IosSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const IosSearchBar = ({
  value,
  onChangeText,
  placeholder = "Search",
}: IosSearchBarProps) => (
  <View
    style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
    className="flex-row items-center h-11 px-4"
  >
    <Ionicons name="search" size={18} color="#5E6B7A" />
    <TextInput
      className="flex-1 ml-2.5 text-[15px] text-[#0F172A] h-full"
      placeholder={placeholder}
      placeholderTextColor="#8E8E93"
      value={value}
      onChangeText={onChangeText}
      returnKeyType="search"
    />
    {value.length > 0 && (
      <TouchableOpacity onPress={() => onChangeText("")} hitSlop={8}>
        <Ionicons name="close-circle" size={18} color="#8E8E93" />
      </TouchableOpacity>
    )}
  </View>
);
