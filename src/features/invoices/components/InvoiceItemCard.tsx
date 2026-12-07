import {
  formatParticularName,
  getSubParticularOptions,
  parseParticularName,
  round2,
} from "@/core/domain";
import ParticularPicker from "@/features/invoices/components/ParticularPicker";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

export interface InvoiceItemData {
  id: string;
  name: string;
  length: string;
  width: string;
  quantity: string;
  rate: string;
}

interface InvoiceItemCardProps {
  item: InvoiceItemData;
  index: number;
  onUpdate: (id: string, field: keyof InvoiceItemData, value: string) => void;
  onRemove: (id: string) => void;
}

type ActivePicker = "none" | "particular" | "subType";

const InvoiceItemCard = ({
  item,
  index,
  onUpdate,
  onRemove,
}: InvoiceItemCardProps) => {
  const initialParsed = parseParticularName(item.name);
  const [activePicker, setActivePicker] = useState<ActivePicker>("none");
  const [customParticularMode, setCustomParticularMode] = useState(
    () => initialParsed.isCustomParticular,
  );
  const [customSubMode, setCustomSubMode] = useState(
    () => initialParsed.isCustomSubType,
  );

  const parsed = parseParticularName(item.name);
  const subOptions = customParticularMode
    ? []
    : getSubParticularOptions(parsed.particular);

  const length = parseFloat(item.length) || 0;
  const width = parseFloat(item.width) || 0;
  const rate = parseFloat(item.rate) || 0;
  const quantity = parseFloat(item.quantity) || 0;
  const totalSqft = round2(length * width);
  const amount = round2(totalSqft * rate * quantity);

  const handleSelectStandardParticular = (value: string) => {
    setCustomParticularMode(false);
    setCustomSubMode(false);
    onUpdate(item.id, "name", value);
  };

  const handleSelectCustomParticular = () => {
    setCustomParticularMode(true);
    setCustomSubMode(false);
    if (!parsed.isCustomParticular) {
      onUpdate(item.id, "name", "");
    }
  };

  const handleSelectSubOption = (value: string) => {
    setCustomSubMode(false);
    onUpdate(item.id, "name", formatParticularName(parsed.particular, value));
  };

  const handleSelectCustomSubOption = () => {
    setCustomSubMode(true);
    onUpdate(item.id, "name", parsed.particular);
  };

  const particularDisplayText = customParticularMode
    ? "Other (Custom)"
    : parsed.particular || "Select particular...";

  const subTypeDisplayText = customSubMode
    ? "Other (Custom)"
    : parsed.subType || "Select configuration...";

  return (
    <View className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-4">
      {/* Card Header: Item Badge & Remove */}
      <View className="flex-row justify-between items-center mb-4">
        <View className="bg-slate-100 px-3 py-1 rounded-full">
          <Text className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
            Item #{index + 1}
          </Text>
        </View>
        {index > 0 && (
          <TouchableOpacity
            onPress={() => onRemove(item.id)}
            hitSlop={8}
            className="p-1.5 rounded-lg bg-red-50"
          >
            <MaterialIcons name="delete-outline" size={20} color="#ef4444" />
          </TouchableOpacity>
        )}
      </View>

      {/* 1. Primary Particular Selector */}
      <View className="mb-4">
        <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
          Particular
        </Text>
        <TouchableOpacity
          onPress={() => setActivePicker("particular")}
          activeOpacity={0.7}
          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12 flex-row items-center justify-between"
        >
          <Text
            numberOfLines={1}
            className={`text-base font-semibold flex-1 mr-2 ${
              parsed.particular || customParticularMode
                ? "text-slate-900"
                : "text-slate-400"
            }`}
          >
            {particularDisplayText}
          </Text>
          <MaterialIcons name="expand-more" size={22} color="#64748b" />
        </TouchableOpacity>

        {customParticularMode && (
          <TextInput
            className="w-full bg-white border border-slate-200 rounded-xl px-3.5 h-12 mt-2 text-base font-semibold text-slate-900 placeholder:text-slate-300"
            placeholder="Enter custom particular..."
            value={item.name}
            onChangeText={(text: string) => onUpdate(item.id, "name", text)}
          />
        )}
      </View>

      {/* 2. Dependent Configuration / Sub-Type Selector */}
      {subOptions.length > 0 && (
        <View className="mb-4">
          <View className="flex-row items-center justify-between mb-1.5">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Configuration / Sub-Type
            </Text>
            <View className="bg-slate-100 px-2 py-0.5 rounded-full">
              <Text className="text-[9px] font-bold text-slate-500 uppercase">
                Optional
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => setActivePicker("subType")}
            activeOpacity={0.7}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12 flex-row items-center justify-between"
          >
            <Text
              numberOfLines={1}
              className={`text-sm font-semibold flex-1 mr-2 ${
                parsed.subType || customSubMode
                  ? "text-slate-900"
                  : "text-slate-400"
              }`}
            >
              {subTypeDisplayText}
            </Text>
            <MaterialIcons name="expand-more" size={22} color="#64748b" />
          </TouchableOpacity>

          {customSubMode && (
            <TextInput
              className="w-full bg-white border border-slate-200 rounded-xl px-3.5 h-12 mt-2 text-sm font-semibold text-slate-900 placeholder:text-slate-300"
              placeholder="Enter custom configuration..."
              value={parsed.subType}
              onChangeText={(text: string) =>
                onUpdate(
                  item.id,
                  "name",
                  formatParticularName(parsed.particular, text),
                )
              }
            />
          )}
        </View>
      )}

      {/* 3. Uncongested 2x2 Dimensions & Pricing Grid */}
      <View className="flex-row gap-3 mb-3">
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
            Length (sqft)
          </Text>
          <TextInput
            className="bg-slate-50 border border-slate-100 rounded-xl px-3.5 h-12 text-lg font-bold text-primary"
            placeholder="0.00"
            keyboardType="numeric"
            value={item.length}
            onChangeText={(text: string) => onUpdate(item.id, "length", text)}
          />
        </View>
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
            Width (sqft)
          </Text>
          <TextInput
            className="bg-slate-50 border border-slate-100 rounded-xl px-3.5 h-12 text-lg font-bold text-primary"
            placeholder="0.00"
            keyboardType="numeric"
            value={item.width}
            onChangeText={(text: string) => onUpdate(item.id, "width", text)}
          />
        </View>
      </View>

      <View className="flex-row gap-3 mb-4">
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
            Rate (₹)
          </Text>
          <TextInput
            className="bg-slate-50 border border-slate-100 rounded-xl px-3.5 h-12 text-lg font-bold text-primary"
            placeholder="0"
            keyboardType="numeric"
            value={item.rate}
            onChangeText={(text: string) => onUpdate(item.id, "rate", text)}
          />
        </View>
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
            Qty
          </Text>
          <TextInput
            className="bg-slate-50 border border-slate-100 rounded-xl px-3.5 h-12 text-lg font-bold text-primary"
            placeholder="1"
            keyboardType="numeric"
            value={item.quantity}
            onChangeText={(text: string) => onUpdate(item.id, "quantity", text)}
          />
        </View>
      </View>

      {/* Row Footer: Validation & Total */}
      <View className="pt-3 border-t border-slate-100 flex-row justify-between items-end">
        <View className="flex-row items-center gap-1.5">
          {amount > 0 ? (
            <>
              <View className="h-2 w-2 rounded-full bg-green-500" />
              <Text className="text-[10px] font-bold text-green-600 uppercase">
                Valid
              </Text>
            </>
          ) : (
            <Text className="text-[10px] font-medium text-slate-400 italic">
              Enter details...
            </Text>
          )}
        </View>

        <View className="items-end flex-row gap-5">
          <View className="items-end">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Unit SQFT
            </Text>
            <Text className="text-lg font-black text-slate-900">
              {totalSqft.toFixed(2)}
            </Text>
          </View>

          <View className="items-end">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Amount
            </Text>
            <Text className="text-lg font-black text-slate-900">
              ₹ {amount.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      {/* Main Particular Picker */}
      <ParticularPicker
        visible={activePicker === "particular"}
        selectedValue={parsed.particular}
        isCustomSelected={customParticularMode}
        onSelect={handleSelectStandardParticular}
        onSelectCustom={handleSelectCustomParticular}
        onClose={() => setActivePicker("none")}
      />

      {/* Dependent Sub-Type Picker */}
      <ParticularPicker
        visible={activePicker === "subType"}
        title={
          parsed.particular
            ? `${parsed.particular} Type`
            : "Select Configuration"
        }
        iconName="tune"
        customLabel="Other (Custom)"
        customSubtitle="Type a custom configuration"
        options={subOptions}
        selectedValue={parsed.subType}
        isCustomSelected={customSubMode}
        onSelect={handleSelectSubOption}
        onSelectCustom={handleSelectCustomSubOption}
        onClose={() => setActivePicker("none")}
      />
    </View>
  );
};

export default InvoiceItemCard;
