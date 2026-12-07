import {
  FLOOR_LOCATION_OPTIONS,
  ROOM_LOCATION_OPTIONS,
  round2,
} from "@/core/domain";
import { OptionSelectorGrid } from "@/features/invoices/components/wizard/OptionSelectorGrid";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface StageMeasurementStepProps {
  floorLocation: string;
  roomLocation: string;
  widthInches: string;
  heightInches: string;
  rate: string;
  quantity: string;
  isEditingItem: boolean;
  onChangeFloor: (floor: string) => void;
  onChangeRoom: (room: string) => void;
  onChangeWidth: (value: string) => void;
  onChangeHeight: (value: string) => void;
  onChangeRate: (value: string) => void;
  onChangeQuantity: (value: string) => void;
  onSaveAndAddAnother: () => void;
  onSaveAndPreview: () => void;
}

export const StageMeasurementStep = ({
  floorLocation,
  roomLocation,
  widthInches,
  heightInches,
  rate,
  quantity,
  isEditingItem,
  onChangeFloor,
  onChangeRoom,
  onChangeWidth,
  onChangeHeight,
  onChangeRate,
  onChangeQuantity,
  onSaveAndAddAnother,
  onSaveAndPreview,
}: StageMeasurementStepProps) => {
  const w = parseFloat(widthInches) || 0;
  const h = parseFloat(heightInches) || 0;
  const r = parseFloat(rate) || 0;
  const q = parseFloat(quantity) || 0;
  const sqft = round2(w * h);
  const amount = round2(sqft * r * q);

  return (
    <View className="gap-6">
      {/* Floor Location */}
      <OptionSelectorGrid
        label="Floor Location"
        options={FLOOR_LOCATION_OPTIONS}
        selectedValue={floorLocation}
        onChange={onChangeFloor}
        columns={2}
        iconName="layers"
        customPlaceholder="e.g. Fourth Floor / Basement"
      />

      {/* Window / Room Location */}
      <OptionSelectorGrid
        label="Window / Area Location"
        options={ROOM_LOCATION_OPTIONS}
        selectedValue={roomLocation}
        onChange={onChangeRoom}
        columns={2}
        iconName="meeting-room"
        customPlaceholder="e.g. Pooja Room / Terrace"
      />

      {/* Dimensions & Billing Rate Card */}
      <View className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <Text className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">
          Dimensions (Inches) &amp; Billing Rate
        </Text>

        <View className="flex-row gap-3 mb-3">
          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
              Width (inch)
            </Text>
            <TextInput
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12 text-lg font-bold text-primary"
              placeholder="0.00"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
              value={widthInches}
              onChangeText={onChangeWidth}
            />
          </View>

          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
              Height (inch)
            </Text>
            <TextInput
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12 text-lg font-bold text-primary"
              placeholder="0.00"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
              value={heightInches}
              onChangeText={onChangeHeight}
            />
          </View>
        </View>

        <View className="flex-row gap-3 mb-4">
          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
              Billing Rate (₹ / sqft)
            </Text>
            <TextInput
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12 text-lg font-bold text-primary"
              placeholder="0"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
              value={rate}
              onChangeText={onChangeRate}
            />
          </View>

          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
              Quantity
            </Text>
            <TextInput
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12 text-lg font-bold text-primary"
              placeholder="1"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
              value={quantity}
              onChangeText={onChangeQuantity}
            />
          </View>
        </View>

        {/* Live Calculation Summary */}
        <View className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex-row justify-between items-center">
          <View>
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Calculated Sqft
            </Text>
            <Text className="text-xl font-black text-slate-900">
              {sqft.toFixed(2)}
            </Text>
          </View>

          <View className="items-end">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Line Amount
            </Text>
            <Text className="text-xl font-black text-primary">
              ₹ {amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </Text>
          </View>
        </View>
      </View>

      {/* Step 7 Action Buttons */}
      <View className="gap-3">
        <TouchableOpacity
          onPress={onSaveAndPreview}
          activeOpacity={0.85}
          className="w-full bg-primary h-14 rounded-xl flex-row items-center justify-center gap-2 shadow-lg shadow-primary/30"
        >
          <MaterialIcons name="visibility" size={20} color="white" />
          <Text className="text-white font-bold text-base">
            {isEditingItem
              ? "Update Item & Preview"
              : "Save Item & Go to Preview"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onSaveAndAddAnother}
          activeOpacity={0.85}
          className="w-full bg-white border-2 border-primary h-13 py-3.5 rounded-xl flex-row items-center justify-center gap-2"
        >
          <MaterialIcons name="add-circle-outline" size={20} color="#2b3d4f" />
          <Text className="text-primary font-bold text-base">
            {isEditingItem ? "Update & Add Another Item" : "Save & Add Another Item"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
