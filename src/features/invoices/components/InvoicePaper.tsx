import {
  BusinessSettings,
  calculateTotalSqftSum,
  DocumentType,
  ExtraChargeLine,
  formatItemSpecLines,
  GstMode,
  InvoiceItem,
  round2,
  splitGstAmount,
} from "@/core/domain";
import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import dayjs from "dayjs";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface InvoicePaperProps {
  invoiceNo: string;
  docType?: DocumentType;
  date: string;
  clientName: string;
  clientAddress?: string;
  clientGstin?: string | null;
  businessSettings: BusinessSettings;
  items: InvoiceItem[];
  subtotal: number;
  extraCharges?: ExtraChargeLine[];
  discount?: number;
  gstMode?: GstMode;
  gstRate?: number;
  gstAmount?: number;
  advancePayment?: number;
  grandTotal: number;
  termsText?: string;
}

const InvoicePaper = ({
  invoiceNo,
  docType = "INVOICE",
  date,
  clientName,
  clientAddress,
  clientGstin,
  businessSettings,
  items,
  subtotal,
  extraCharges = [],
  discount = 0,
  gstMode = "NONE",
  gstRate = 0,
  gstAmount = 0,
  advancePayment = 0,
  grandTotal,
  termsText,
}: InvoicePaperProps) => {
  const isQuote = docType === "QUOTE";
  const { cgstAmount: cgst, sgstAmount: sgst } = splitGstAmount(
    gstAmount,
    gstMode,
  );
  const totalSqft = calculateTotalSqftSum(items);

  return (
    <View
      style={IOS_GLASS_SURFACE}
      className="rounded-3xl overflow-hidden mb-6"
    >
      {/* 1. Document Header Band */}
      <View
        style={
          isQuote
            ? {
                backgroundColor: "#F4F7FA",
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: "rgba(43, 61, 79, 0.1)",
              }
            : {
                borderBottomWidth: StyleSheet.hairlineWidth,
                borderBottomColor: "rgba(43, 61, 79, 0.08)",
              }
        }
        className="px-4 pt-4 pb-4"
      >
        <View className="flex-row justify-between items-start mb-4">
          <View className="flex-1 pr-3">
            <Text className="text-[22px] font-extrabold text-[#2b3d4f] uppercase tracking-tight">
              {isQuote ? "QUOTATION" : "INVOICE"}
            </Text>
            <View className="flex-row items-center gap-2 mt-1 flex-wrap">
              <View
                style={{
                  backgroundColor: isQuote ? "#E8EEF3" : "#F1F5F9",
                }}
                className="px-2.5 py-0.5 rounded-full"
              >
                <Text className="text-[11px] font-bold text-[#2b3d4f]">
                  #{invoiceNo}
                </Text>
              </View>
              {isQuote && (
                <View
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderWidth: 1,
                    borderColor: "#D6E0EA",
                  }}
                  className="px-2.5 py-0.5 rounded-full"
                >
                  <Text className="text-[10px] font-bold uppercase text-[#2b3d4f]">
                    Estimate
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Original AluMetric Brand Square preserved intact */}
          <View className="h-10 w-10 bg-primary rounded-xl items-center justify-center">
            <MaterialIcons name="architecture" size={24} color="white" />
          </View>
        </View>

        <View className="flex-row justify-between gap-3">
          {/* Seller */}
          <View className="flex-1 bg-white rounded-2xl p-3">
            <Text className="text-[10px] uppercase tracking-wider text-[#5E6B7A] font-bold mb-1">
              From
            </Text>
            <Text className="font-bold text-[12px] text-[#0F172A]">
              {businessSettings.businessName}
            </Text>
            {!!businessSettings.address && (
              <Text className="text-[10px] text-[#5E6B7A] leading-4 mt-0.5">
                {businessSettings.address}
              </Text>
            )}
            {!!businessSettings.phone && (
              <Text className="text-[10px] text-[#5E6B7A] mt-0.5">
                Ph: {businessSettings.phone}
              </Text>
            )}
            {!!businessSettings.gstin && (
              <Text className="text-[10px] text-[#5E6B7A] mt-0.5">
                GST: {businessSettings.gstin}
              </Text>
            )}
          </View>

          {/* Buyer */}
          <View className="flex-1 bg-white rounded-2xl p-3">
            <Text className="text-[10px] uppercase tracking-wider text-[#5E6B7A] font-bold mb-1">
              {isQuote ? "Estimate For" : "Bill To"}
            </Text>
            <Text className="font-bold text-[12px] text-[#0F172A]">
              {clientName}
            </Text>
            <Text className="text-[10px] text-[#5E6B7A] leading-4 mt-0.5">
              {clientAddress || "No Address"}
            </Text>
            {!!clientGstin && (
              <Text className="text-[10px] text-[#5E6B7A] mt-0.5">
                GST: {clientGstin}
              </Text>
            )}
          </View>
        </View>
      </View>

      {/* 2. Date & Items Summary Strip */}
      <View
        style={{
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: "rgba(43, 61, 79, 0.08)",
        }}
        className="px-4 py-2.5 bg-[#F1F5F9] flex-row justify-between items-center"
      >
        <View>
          <Text className="text-[10px] uppercase text-[#5E6B7A] font-bold">
            Date
          </Text>
          <Text className="text-[12px] font-semibold text-[#0F172A]">
            {dayjs(date).format("DD MMM YYYY")}
          </Text>
        </View>
        <View className="items-end">
          <Text className="text-[10px] uppercase text-[#5E6B7A] font-bold">
            Summary
          </Text>
          <Text className="text-[12px] font-semibold text-[#2b3d4f]">
            {items.length} item(s) • {totalSqft.toFixed(2)} sq.ft
          </Text>
        </View>
      </View>

      {/* 3. Items List */}
      <View className="px-4 py-2">
        {items.map((item, idx) => {
          const specLines = formatItemSpecLines(item.spec);
          const isLast = idx === items.length - 1;

          return (
            <View
              key={item.id}
              style={
                !isLast
                  ? {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: "rgba(43, 61, 79, 0.08)",
                    }
                  : undefined
              }
              className="py-3"
            >
              <View className="flex-row items-start justify-between gap-2">
                <View className="flex-1 pr-2">
                  <Text className="text-[13px] font-bold text-[#0F172A]">
                    {idx + 1}. {item.name}
                  </Text>
                  {specLines.map((line, specIdx) => (
                    <Text
                      key={specIdx}
                      className="text-[11px] text-[#5E6B7A] mt-0.5 leading-4"
                    >
                      {line}
                    </Text>
                  ))}
                </View>

                <Text className="text-[14px] font-extrabold text-[#0F172A]">
                  ₹{Number(item.total).toLocaleString("en-IN")}
                </Text>
              </View>

              <View className="flex-row items-center justify-between mt-2 bg-[#F8FAFC] rounded-xl px-3 py-1.5">
                <Text className="text-[11px] font-semibold text-[#2b3d4f]">
                  {item.length}&quot; × {item.width}&quot;
                </Text>
                <Text className="text-[11px] font-medium text-[#5E6B7A]">
                  {Number(item.totalSqft).toFixed(2)} sq.ft • Qty {item.quantity}{" "}
                  • ₹{item.rate}/ft
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* 4. Totals Section */}
      <View
        style={{
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: "rgba(43, 61, 79, 0.08)",
        }}
        className="p-4 bg-[#F8FAFC]"
      >
        <View className="gap-1.5">
          <View className="flex-row justify-between">
            <Text className="text-[12px] text-[#5E6B7A]">Subtotal</Text>
            <Text className="text-[12px] font-semibold text-[#0F172A]">
              ₹{subtotal.toLocaleString("en-IN")}
            </Text>
          </View>

          {extraCharges.map((line) => (
            <View key={line.id} className="flex-row justify-between">
              <Text className="text-[12px] text-[#5E6B7A] flex-1 pr-2">
                {line.label}
              </Text>
              <Text className="text-[12px] font-semibold text-[#0F172A]">
                + ₹{line.amount.toLocaleString("en-IN")}
              </Text>
            </View>
          ))}

          {discount > 0 && (
            <View className="flex-row justify-between">
              <Text className="text-[12px] text-[#5E6B7A]">Discount</Text>
              <Text className="text-[12px] font-semibold text-[#FF3B30]">
                - ₹{discount.toLocaleString("en-IN")}
              </Text>
            </View>
          )}

          {gstMode === "CGST_SGST" && gstAmount > 0 && (
            <>
              <View className="flex-row justify-between">
                <Text className="text-[12px] text-[#5E6B7A]">
                  CGST ({round2(gstRate / 2)}%)
                </Text>
                <Text className="text-[12px] font-semibold text-[#0F172A]">
                  + ₹{cgst.toLocaleString("en-IN")}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-[12px] text-[#5E6B7A]">
                  SGST ({round2(gstRate / 2)}%)
                </Text>
                <Text className="text-[12px] font-semibold text-[#0F172A]">
                  + ₹{sgst.toLocaleString("en-IN")}
                </Text>
              </View>
            </>
          )}

          {gstMode === "IGST" && gstAmount > 0 && (
            <View className="flex-row justify-between">
              <Text className="text-[12px] text-[#5E6B7A]">
                IGST ({gstRate}%)
              </Text>
              <Text className="text-[12px] font-semibold text-[#0F172A]">
                + ₹{gstAmount.toLocaleString("en-IN")}
              </Text>
            </View>
          )}

          {advancePayment > 0 && (
            <View className="flex-row justify-between">
              <Text className="text-[12px] text-[#5E6B7A]">Advance</Text>
              <Text className="text-[12px] font-semibold text-[#248A3D]">
                - ₹{advancePayment.toLocaleString("en-IN")}
              </Text>
            </View>
          )}
        </View>

        <View className="bg-[#E8EEF3] rounded-2xl px-4 py-3 mt-3 flex-row justify-between items-center">
          <Text className="text-[14px] font-bold text-[#2b3d4f]">
            {isQuote ? "Estimated Total" : "Total Amount"}
          </Text>
          <Text className="text-[18px] font-extrabold text-[#2b3d4f]">
            ₹{grandTotal.toLocaleString("en-IN")}
          </Text>
        </View>
      </View>

      {/* 5. Footer Notes */}
      <View
        style={{
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: "rgba(43, 61, 79, 0.08)",
        }}
        className="p-4"
      >
        {!!termsText && (
          <View className="mb-3">
            <Text className="text-[10px] uppercase text-[#5E6B7A] font-bold mb-1">
              Terms
            </Text>
            <Text className="text-[11px] text-[#5E6B7A] leading-4">
              {termsText}
            </Text>
          </View>
        )}
        {!!businessSettings.bankDetails && (
          <>
            <Text className="text-[10px] uppercase text-[#5E6B7A] font-bold mb-1">
              Bank Details
            </Text>
            <Text className="text-[11px] text-[#5E6B7A] leading-tight mb-3">
              {businessSettings.bankDetails}
            </Text>
          </>
        )}
        <View
          style={
            businessSettings.bankDetails || termsText
              ? {
                  paddingTop: 12,
                  borderTopWidth: StyleSheet.hairlineWidth,
                  borderTopColor: "rgba(43, 61, 79, 0.08)",
                }
              : undefined
          }
        >
          <Text className="text-[10px] text-[#8E8E93] text-center">
            Computer generated {isQuote ? "quotation" : "invoice"}. No signature
            required.
          </Text>
        </View>
      </View>
    </View>
  );
};

export default InvoicePaper;
