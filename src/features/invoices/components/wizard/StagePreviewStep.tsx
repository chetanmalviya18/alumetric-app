import {
  BusinessSettings,
  Client,
  formatItemSpecLines,
  InvoiceItem,
} from "@/core/domain";
import InvoicePaper from "@/features/invoices/components/InvoicePaper";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface StagePreviewStepProps {
  client: Client;
  clientAddress: string;
  businessSettings: BusinessSettings;
  items: InvoiceItem[];
  subtotal: number;
  discountText: string;
  advancePaymentText: string;
  grandTotal: number;
  saving: boolean;
  onChangeDiscount: (val: string) => void;
  onChangeAdvancePayment: (val: string) => void;
  onEditItem: (index: number) => void;
  onRemoveItem: (index: number) => void;
  onAddAnotherItem: () => void;
  onGenerateInvoice: () => void;
}

export const StagePreviewStep = ({
  client,
  clientAddress,
  businessSettings,
  items,
  subtotal,
  discountText,
  advancePaymentText,
  grandTotal,
  saving,
  onChangeDiscount,
  onChangeAdvancePayment,
  onEditItem,
  onRemoveItem,
  onAddAnotherItem,
  onGenerateInvoice,
}: StagePreviewStepProps) => {
  const discount = parseFloat(discountText) || 0;
  const advancePayment = parseFloat(advancePaymentText) || 0;

  return (
    <View className="gap-5">
      {/* Items Quick Manager */}
      <View className="bg-white rounded-2xl border border-slate-200 p-4">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Configured Items ({items.length})
          </Text>
          <TouchableOpacity
            onPress={onAddAnotherItem}
            className="flex-row items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-full"
          >
            <MaterialIcons name="add" size={16} color="#2b3d4f" />
            <Text className="text-xs font-bold text-primary">Add Item</Text>
          </TouchableOpacity>
        </View>

        <View className="gap-2.5">
          {items.map((item, idx) => {
            const specLines = formatItemSpecLines(item.spec);
            return (
              <View
                key={item.id}
                className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex-row items-start justify-between gap-3"
              >
                <View className="flex-1">
                  <Text className="text-sm font-bold text-primary">
                    {idx + 1}. {item.name}
                  </Text>
                  {specLines.map((line, i) => (
                    <Text key={i} className="text-[11px] text-slate-500 mt-0.5">
                      {line}
                    </Text>
                  ))}
                  <Text className="text-xs font-semibold text-slate-700 mt-1">
                    {item.length}&quot; × {item.width}&quot; • Sqft:{" "}
                    {item.totalSqft.toFixed(2)} • Qty: {item.quantity} • ₹
                    {item.total.toLocaleString("en-IN")}
                  </Text>
                </View>

                <View className="flex-row items-center gap-1">
                  <TouchableOpacity
                    onPress={() => onEditItem(idx)}
                    className="p-2 bg-white border border-slate-200 rounded-lg"
                  >
                    <MaterialIcons name="edit" size={16} color="#2b3d4f" />
                  </TouchableOpacity>
                  {items.length > 1 && (
                    <TouchableOpacity
                      onPress={() => onRemoveItem(idx)}
                      className="p-2 bg-red-50 border border-red-100 rounded-lg"
                    >
                      <MaterialIcons
                        name="delete-outline"
                        size={16}
                        color="#ef4444"
                      />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Discount & Advance Payment */}
      <View className="bg-white rounded-2xl border border-slate-200 p-4">
        <Text className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">
          Deductions &amp; Advance
        </Text>
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
              Discount (₹)
            </Text>
            <TextInput
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12 text-base font-bold text-primary"
              placeholder="0"
              keyboardType="numeric"
              value={discountText}
              onChangeText={onChangeDiscount}
            />
          </View>
          <View className="flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
              Advance Paid (₹)
            </Text>
            <TextInput
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 h-12 text-base font-bold text-primary"
              placeholder="0"
              keyboardType="numeric"
              value={advancePaymentText}
              onChangeText={onChangeAdvancePayment}
            />
          </View>
        </View>
      </View>

      {/* Live Invoice Paper Preview */}
      <View>
        <Text className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
          Live Invoice Preview
        </Text>
        <InvoicePaper
          invoiceNo={`${businessSettings.invoicePrefix}DRAFT`}
          date={new Date().toISOString()}
          clientName={client.fullName}
          clientAddress={clientAddress}
          clientGstin={client.gstin}
          businessSettings={businessSettings}
          items={items}
          subtotal={subtotal}
          discount={discount}
          advancePayment={advancePayment}
          grandTotal={grandTotal}
        />
      </View>

      {/* Final Save CTA */}
      <TouchableOpacity
        onPress={onGenerateInvoice}
        disabled={saving}
        activeOpacity={0.85}
        className="w-full bg-primary h-14 rounded-xl flex-row items-center justify-center gap-2 shadow-lg shadow-primary/30"
      >
        {saving ? (
          <ActivityIndicator color="white" />
        ) : (
          <>
            <MaterialIcons name="receipt-long" size={22} color="white" />
            <Text className="text-white font-bold text-base">
              Generate &amp; Save Invoice
            </Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};
