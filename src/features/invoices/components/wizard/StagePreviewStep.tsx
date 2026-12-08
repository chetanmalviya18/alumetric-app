import {
  IosPrimaryButton,
  IosSegmentedControl,
  IosSegmentOption,
} from "@/core/components/ios";
import { ScalePressable } from "@/core/components/motion";
import {
  BusinessSettings,
  Client,
  DocumentType,
  formatItemSpecLines,
  InvoiceItem,
} from "@/core/domain";
import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import InvoicePaper from "@/features/invoices/components/InvoicePaper";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

interface StagePreviewStepProps {
  client: Client;
  clientAddress: string;
  businessSettings: BusinessSettings;
  items: InvoiceItem[];
  docType: DocumentType;
  termsText: string;
  subtotal: number;
  discountText: string;
  advancePaymentText: string;
  grandTotal: number;
  saving: boolean;
  docTypeLocked?: boolean;
  onChangeDocType: (docType: DocumentType) => void;
  onChangeTerms: (val: string) => void;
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
  docType,
  termsText,
  subtotal,
  discountText,
  advancePaymentText,
  grandTotal,
  saving,
  docTypeLocked = false,
  onChangeDocType,
  onChangeTerms,
  onChangeDiscount,
  onChangeAdvancePayment,
  onEditItem,
  onRemoveItem,
  onAddAnotherItem,
  onGenerateInvoice,
}: StagePreviewStepProps) => {
  const discount = parseFloat(discountText) || 0;
  const advancePayment = parseFloat(advancePaymentText) || 0;

  const isQuote = docType === "QUOTE";

  return (
    <View className="gap-5">
      {/* Document Type Indicator or Switcher */}
      {docTypeLocked ? (
        <View
          style={IOS_GLASS_SURFACE}
          className="rounded-3xl p-4 flex-row items-center justify-between gap-3"
        >
          <View className="flex-row items-center gap-3 flex-1 pr-2">
            <View className="h-10 w-10 rounded-full bg-[#E8EEF3] items-center justify-center">
              <Ionicons
                name={isQuote ? "document-text-outline" : "receipt-outline"}
                size={20}
                color="#2b3d4f"
              />
            </View>
            <View className="flex-1">
              <Text className="text-[15px] font-bold text-[#0F172A]">
                {isQuote ? "Quotation Draft" : "Invoice Draft"}
              </Text>
              <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
                Prefix:{" "}
                {isQuote
                  ? businessSettings.quotePrefix || "QT-"
                  : businessSettings.invoicePrefix}
                {isQuote ? " • Convert to bill later in 1 tap" : ""}
              </Text>
            </View>
          </View>
          <View className="bg-[#E8EEF3] px-3 py-1 rounded-full">
            <Text className="text-[11px] font-bold uppercase text-[#2b3d4f]">
              {isQuote ? "Quote" : "Invoice"}
            </Text>
          </View>
        </View>
      ) : (
        <View
          style={IOS_GLASS_SURFACE}
          className="rounded-3xl p-4"
        >
          <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-3">
            Document Type
          </Text>
          <IosSegmentedControl
            options={
              [
                {
                  key: "INVOICE",
                  label: `Invoice (${businessSettings.invoicePrefix})`,
                },
                {
                  key: "QUOTE",
                  label: `Quotation (${businessSettings.quotePrefix || "QT-"})`,
                },
              ] as readonly IosSegmentOption<DocumentType>[]
            }
            selectedKey={docType}
            onChange={onChangeDocType}
          />
        </View>
      )}

      {/* Items Quick Manager */}
      <View
        style={IOS_GLASS_SURFACE}
        className="rounded-3xl p-4"
      >
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
            Added Items ({items.length})
          </Text>
          <ScalePressable
            onPress={onAddAnotherItem}
            className="flex-row items-center gap-1 bg-[#E8EEF3] px-3 py-1.5 rounded-full"
          >
            <Ionicons name="add" size={16} color="#2b3d4f" />
            <Text className="text-[12px] font-semibold text-[#2b3d4f]">
              Add Item
            </Text>
          </ScalePressable>
        </View>

        <View className="gap-2.5">
          {items.map((item, idx) => {
            const specLines = formatItemSpecLines(item.spec);
            return (
              <View
                key={item.id}
                className="bg-[#F1F5F9] rounded-2xl p-3.5 flex-row items-start justify-between gap-3"
              >
                <View className="flex-1">
                  <Text className="text-[14px] font-bold text-[#0F172A]">
                    {idx + 1}. {item.name}
                  </Text>
                  {specLines.map((line, i) => (
                    <Text key={i} className="text-[11px] text-[#5E6B7A] mt-0.5">
                      {line}
                    </Text>
                  ))}
                  <Text className="text-[12px] font-semibold text-[#2b3d4f] mt-1">
                    {item.length}&quot; × {item.width}&quot; • Sqft:{" "}
                    {item.totalSqft.toFixed(2)} • Qty: {item.quantity} • ₹
                    {item.total.toLocaleString("en-IN")}
                  </Text>
                </View>

                <View className="flex-row items-center gap-1.5">
                  <TouchableOpacity
                    onPress={() => onEditItem(idx)}
                    className="p-2 bg-white rounded-full"
                  >
                    <Ionicons name="create-outline" size={16} color="#2b3d4f" />
                  </TouchableOpacity>
                  {items.length > 1 && (
                    <TouchableOpacity
                      onPress={() => onRemoveItem(idx)}
                      className="p-2 bg-[#FFE5E5] rounded-full"
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color="#FF3B30"
                      />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Deductions & Advance */}
      <View
        style={IOS_GLASS_SURFACE}
        className="rounded-3xl p-4 gap-4"
      >
        <View>
          <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-3">
            Deductions &amp; Advance
          </Text>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1">
                Discount (₹)
              </Text>
              <TextInput
                className="bg-[#F1F5F9] rounded-2xl px-3.5 h-12 text-[16px] font-bold text-[#0F172A]"
                placeholder="0"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={discountText}
                onChangeText={onChangeDiscount}
              />
            </View>
            <View className="flex-1">
              <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1">
                Advance Paid (₹)
              </Text>
              <TextInput
                className="bg-[#F1F5F9] rounded-2xl px-3.5 h-12 text-[16px] font-bold text-[#0F172A]"
                placeholder="0"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={advancePaymentText}
                onChangeText={onChangeAdvancePayment}
              />
            </View>
          </View>
        </View>

        <View>
          <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1">
            Terms &amp; Notes (optional)
          </Text>
          <TextInput
            className="bg-[#F1F5F9] rounded-2xl p-3.5 text-[13px] text-[#0F172A] min-h-[64px]"
            multiline
            placeholder="Custom terms (one per line)..."
            placeholderTextColor="#94A3B8"
            value={termsText}
            onChangeText={onChangeTerms}
          />
        </View>
      </View>

      {/* Live Preview */}
      <View>
        <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] px-1 mb-2">
          Live {isQuote ? "Quotation" : "Invoice"} Preview
        </Text>
        <InvoicePaper
          invoiceNo={`${
            isQuote
              ? businessSettings.quotePrefix || "QT-"
              : businessSettings.invoicePrefix
          }DRAFT`}
          docType={docType}
          date={new Date().toISOString()}
          clientName={client.fullName}
          clientAddress={clientAddress}
          clientGstin={client.gstin}
          businessSettings={businessSettings}
          items={items}
          subtotal={subtotal}
          extraCharges={[]}
          discount={discount}
          gstMode="NONE"
          gstRate={0}
          gstAmount={0}
          advancePayment={advancePayment}
          grandTotal={grandTotal}
          termsText={termsText}
        />
      </View>

      {/* Final Save CTA */}
      <IosPrimaryButton
        title={
          isQuote ? "Generate & Save Quotation" : "Generate & Save Invoice"
        }
        icon="document-text-outline"
        loading={saving}
        onPress={onGenerateInvoice}
        variant="primary"
      />
    </View>
  );
};
