import { isStandardParticular } from "@/core/domain";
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

const InvoiceItemCard = ({
  item,
  index,
  onUpdate,
  onRemove,
}: InvoiceItemCardProps) => {
  const [pickerVisible, setPickerVisible] = useState(false);
  const [isCustomMode, setIsCustomMode] = useState(() =>
    Boolean(item.name.trim() && !isStandardParticular(item.name)),
  );

  const length = parseFloat(item.length) || 0;
  const width = parseFloat(item.width) || 0;
  const rate = parseFloat(item.rate) || 0;
  const quantity = parseInt(item.quantity, 10) || 0;
  const amount = length * width * rate * quantity;
  const totalSqft = length * width;

  const handleSelectStandard = (value: string) => {
    setIsCustomMode(false);
    onUpdate(item.id, "name", value);
  };

  const handleSelectCustom = () => {
    setIsCustomMode(true);
    if (isStandardParticular(item.name)) {
      onUpdate(item.id, "name", "");
    }
  };

  const dropdownDisplayText = isCustomMode
    ? "Other (Custom)"
    : item.name || "Select particular...";

  return (
    <View className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-4">
      {/* Row Header: Particular Dropdown & Delete */}
      <View className="flex-row justify-between items-start mb-4">
        <View className="flex-1 mr-4">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
            Particular
          </Text>

          <TouchableOpacity
            onPress={() => setPickerVisible(true)}
            activeOpacity={0.7}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 h-12 flex-row items-center justify-between"
          >
            <Text
              numberOfLines={1}
              className={`text-base font-semibold flex-1 mr-2 ${
                item.name || isCustomMode ? "text-slate-900" : "text-slate-400"
              }`}
            >
              {dropdownDisplayText}
            </Text>
            <MaterialIcons name="expand-more" size={22} color="#64748b" />
          </TouchableOpacity>

          {isCustomMode && (
            <TextInput
              className="w-full border-b border-slate-200 py-2 mt-2 text-base font-semibold text-slate-900 placeholder:text-slate-300"
              placeholder="Enter custom particular..."
              value={item.name}
              onChangeText={(text: string) => onUpdate(item.id, "name", text)}
            />
          )}
        </View>
        {index > 0 && (
          <TouchableOpacity onPress={() => onRemove(item.id)} className="p-2">
            <MaterialIcons name="delete-outline" size={24} color={"#ef4444"} />
          </TouchableOpacity>
        )}
      </View>

      {/* Inputs Grid */}
      <View className="flex-row gap-3 mb-4">
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ">
            Length
          </Text>
          <Text className="text-[10px] lowercase tracking-widest text-slate-400 mb-1.5">
            (in sqft)
          </Text>
          <TextInput
            className="bg-slate-50 rounded-lg px-3 h-12 text-lg font-bold text-primary"
            placeholder="0.00"
            keyboardType="numeric"
            value={item.length}
            onChangeText={(text: string) => onUpdate(item.id, "length", text)}
          />
        </View>
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ">
            Width
          </Text>
          <Text className="text-[10px] lowercase tracking-widest text-slate-400 mb-1.5">
            (in sqft)
          </Text>
          <TextInput
            className="bg-slate-50 rounded-lg px-3 h-12 text-lg font-bold text-primary"
            placeholder="0.00"
            keyboardType="numeric"
            value={item.width}
            onChangeText={(text: string) => onUpdate(item.id, "width", text)}
          />
        </View>
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ">
            Rate
          </Text>
          <Text className="text-[10px] lowercase tracking-widest text-slate-400 mb-1.5" />
          <TextInput
            className="bg-slate-50 rounded-lg px-3 h-12 text-lg font-bold text-primary"
            placeholder="0"
            keyboardType="numeric"
            value={item.rate}
            onChangeText={(text: string) => onUpdate(item.id, "rate", text)}
          />
        </View>
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ">
            Qty
          </Text>
          <Text className="text-[10px] lowercase tracking-widest text-slate-400 mb-1.5" />
          <TextInput
            className="bg-slate-50 rounded-lg px-3 h-12 text-lg font-bold text-primary"
            placeholder="1"
            keyboardType="numeric"
            value={item.quantity}
            onChangeText={(text: string) => onUpdate(item.id, "quantity", text)}
          />
        </View>
      </View>

      {/* Row Footer: Validation & Total */}
      <View className="pt-3 border-t border-slate-50 flex-row justify-between items-end">
        <View className="flex-row items-center gap-1">
          {amount > 0 ? (
            <>
              <View className="h-2 w-2 rounded-full bg-green-500" />
              <Text className="text-[10px] font-bold text-green-600 uppercase">
                Valid
              </Text>
            </>
          ) : (
            <Text className="text-[10px] font-medium text-slate-300 italic">
              Enter details...
            </Text>
          )}
        </View>

        <View className="items-end flex-row gap-5">
          <View className="flex justify-center items-center">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Total SQFT
            </Text>
            <Text className="text-xl font-black text-slate-900">
              {totalSqft.toFixed(2)}
            </Text>
          </View>

          <View className="flex justify-center items-center">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Amount
            </Text>
            <Text className="text-xl font-black text-slate-900">
              ₹ {amount.toFixed(2)}
            </Text>
          </View>
        </View>
      </View>

      <ParticularPicker
        visible={pickerVisible}
        selectedValue={item.name}
        isCustomSelected={isCustomMode}
        onSelect={handleSelectStandard}
        onSelectCustom={handleSelectCustom}
        onClose={() => setPickerVisible(false)}
      />
    </View>
  );
};

export default InvoiceItemCard;
