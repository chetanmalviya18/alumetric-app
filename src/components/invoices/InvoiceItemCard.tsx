import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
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
  const length = parseFloat(item.length) || 0;
  const width = parseFloat(item.width) || 0;
  const rate = parseFloat(item.rate) || 0;
  const quantity = parseInt(item.quantity) || 0;
  const amount = length * width * rate * quantity;
  const totalSqft = length * width;

  return (
    <View className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm mb-4">
      {/* Row Header: Description & Delete */}
      <View className="flex-row justify-between items-start mb-4">
        <View className="flex-1 mr-4">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
            Particular
          </Text>
          <TextInput
            className="w-full border-b border-slate-100 py-1 text-base font-semibold text-slate-900 placeholder:text-slate-300"
            placeholder="e.g. Sliding Window"
            value={item.name}
            onChangeText={(text) => onUpdate(item.id, "name", text)}
          />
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
            onChangeText={(text) => onUpdate(item.id, "length", text)}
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
            onChangeText={(text) => onUpdate(item.id, "width", text)}
          />
        </View>
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ">
            Rate
          </Text>
          <Text className="text-[10px] lowercase tracking-widest text-slate-400 mb-0.5"></Text>
          <TextInput
            className="bg-slate-50 rounded-lg px-3 h-12 text-lg font-bold text-primary"
            placeholder="0"
            keyboardType="numeric"
            value={item.rate}
            onChangeText={(text) => onUpdate(item.id, "rate", text)}
          />
        </View>
        <View className="flex-1">
          <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ">
            Qty
          </Text>
          <Text className="text-[10px] lowercase tracking-widest text-slate-400 mb-0.5"></Text>
          <TextInput
            className="bg-slate-50 rounded-lg px-3 h-12 text-lg font-bold text-primary"
            placeholder="1"
            keyboardType="numeric"
            value={item.quantity}
            onChangeText={(text) => onUpdate(item.id, "quantity", text)}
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
    </View>
  );
};

export default InvoiceItemCard;
