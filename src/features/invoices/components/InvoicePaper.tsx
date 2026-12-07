import {
  BusinessSettings,
  formatItemSpecLines,
  InvoiceItem,
} from "@/core/domain";
import { MaterialIcons } from "@expo/vector-icons";
import dayjs from "dayjs";
import React from "react";
import { Text, View } from "react-native";

interface InvoicePaperProps {
  invoiceNo: string;
  date: string;
  clientName: string;
  clientAddress?: string;
  clientGstin?: string | null;
  businessSettings: BusinessSettings;
  items: InvoiceItem[];
  subtotal: number;
  discount?: number;
  advancePayment?: number;
  grandTotal: number;
}

const InvoicePaper = ({
  invoiceNo,
  date,
  clientName,
  clientAddress,
  clientGstin,
  businessSettings,
  items,
  subtotal,
  discount = 0,
  advancePayment = 0,
  grandTotal,
}: InvoicePaperProps) => {
  return (
    <View className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm mb-6">
      {/* 1. Header Section */}
      <View className="p-5 border-b border-slate-100">
        <View className="flex-row justify-between items-start mb-6">
          <View>
            <Text className="text-2xl font-extrabold text-primary uppercase tracking-tighter">
              INVOICE
            </Text>
            <Text className="text-xs text-slate-400 font-medium">
              #{invoiceNo}
            </Text>
          </View>
          <View className="h-10 w-10 bg-primary rounded-lg items-center justify-center">
            <MaterialIcons name="architecture" size={24} color="white" />
          </View>
        </View>

        <View className="flex-row justify-between gap-4">
          {/* Seller */}
          <View className="flex-1">
            <Text className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">
              Seller
            </Text>
            <Text className="font-bold text-xs text-slate-900">
              {businessSettings.businessName}
            </Text>
            {!!businessSettings.address && (
              <Text className="text-[10px] text-slate-500 leading-4 mt-0.5">
                {businessSettings.address}
              </Text>
            )}
            {!!businessSettings.phone && (
              <Text className="text-[10px] text-slate-500 mt-0.5">
                Ph: {businessSettings.phone}
              </Text>
            )}
            {!!businessSettings.gstin && (
              <Text className="text-[10px] text-slate-500 mt-0.5">
                GST: {businessSettings.gstin}
              </Text>
            )}
          </View>

          {/* Buyer */}
          <View className="flex-1 items-end">
            <Text className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">
              Bill To
            </Text>
            <Text className="font-bold text-xs text-slate-900 text-right">
              {clientName}
            </Text>
            <Text className="text-[10px] text-slate-500 leading-4 mt-0.5 text-right">
              {clientAddress || "No Address"}
            </Text>
            {!!clientGstin && (
              <Text className="text-[10px] text-slate-500 mt-0.5 text-right">
                GST: {clientGstin}
              </Text>
            )}
          </View>
        </View>
      </View>

      {/* 2. Dates Row */}
      <View className="px-5 py-3 bg-slate-50 flex-row justify-between border-b border-slate-100">
        <View>
          <Text className="text-[10px] uppercase text-slate-400 font-bold">
            Date
          </Text>
          <Text className="text-xs font-semibold text-slate-700">
            {dayjs(date).format("DD MMM YYYY")}
          </Text>
        </View>
      </View>

      {/* 3. Items Table */}
      <View className="p-0">
        {/* Table Header */}
        <View className="flex-row bg-slate-50 border-b border-slate-100 py-2 px-5">
          <Text className="flex-1 text-[10px] uppercase tracking-widest text-slate-400 font-bold">
            Particular
          </Text>
          <Text className="w-12 text-right text-[10px] uppercase tracking-widest text-slate-400 font-bold">
            SQFT
          </Text>
          <Text className="w-12 text-right text-[10px] uppercase tracking-widest text-slate-400 font-bold">
            Qty
          </Text>
          <Text className="w-16 text-right text-[10px] uppercase tracking-widest text-slate-400 font-bold">
            Rate
          </Text>
          <Text className="w-20 text-right text-[10px] uppercase tracking-widest text-slate-400 font-bold">
            Amount
          </Text>
        </View>

        {/* Table Rows */}
        {items.map((item) => {
          const specLines = formatItemSpecLines(item.spec);

          return (
            <View
              key={item.id}
              className="flex-row py-3 px-5 border-b border-slate-50"
            >
              <View className="flex-1 pr-2">
                <Text className="text-xs font-bold text-slate-900">
                  {item.name}
                </Text>
                {specLines.map((line, idx) => (
                  <Text
                    key={idx}
                    className="text-[10px] text-slate-500 mt-0.5 leading-3.5"
                  >
                    {line}
                  </Text>
                ))}
                <Text className="text-[10px] text-slate-400 mt-0.5">
                  {item.length}&quot; × {item.width}&quot;
                </Text>
              </View>

              <Text className="w-12 text-right text-xs text-slate-600">
                {Number(item.totalSqft).toFixed(2)}
              </Text>
              <Text className="w-12 text-right text-xs text-slate-600">
                {item.quantity}
              </Text>
              <Text className="w-16 text-right text-xs text-slate-600">
                ₹{item.rate}
              </Text>
              <Text className="w-20 text-right text-xs font-bold text-slate-900">
                ₹{Number(item.total).toLocaleString("en-IN")}
              </Text>
            </View>
          );
        })}
      </View>

      {/* 4. Totals Section */}
      <View className="p-5 bg-slate-50">
        <View className="ml-auto w-44">
          <View className="flex-row justify-between mb-1">
            <Text className="text-xs text-slate-500">Subtotal</Text>
            <Text className="text-xs font-medium text-slate-700">
              ₹{subtotal.toLocaleString("en-IN")}
            </Text>
          </View>

          {discount > 0 && (
            <View className="flex-row justify-between mb-1">
              <Text className="text-xs text-slate-500">Discount</Text>
              <Text className="text-xs font-medium text-red-500">
                - ₹{discount.toLocaleString("en-IN")}
              </Text>
            </View>
          )}

          {advancePayment > 0 && (
            <View className="flex-row justify-between mb-1">
              <Text className="text-xs text-slate-500">Advance</Text>
              <Text className="text-xs font-medium text-green-600">
                - ₹{advancePayment.toLocaleString("en-IN")}
              </Text>
            </View>
          )}
          <View className="h-px bg-slate-200 my-2" />
          <View className="flex-row justify-between">
            <Text className="text-sm font-extrabold text-primary">Total</Text>
            <Text className="text-sm font-extrabold text-primary">
              ₹{grandTotal.toLocaleString("en-IN")}
            </Text>
          </View>
        </View>
      </View>

      {/* 5. Footer Notes */}
      <View className="p-5 border-t border-slate-100">
        {!!businessSettings.bankDetails && (
          <>
            <Text className="text-[10px] uppercase text-slate-400 font-bold mb-1">
              Bank Details
            </Text>
            <Text className="text-[10px] text-slate-500 leading-tight mb-4">
              {businessSettings.bankDetails}
            </Text>
          </>
        )}
        <View
          className={
            businessSettings.bankDetails
              ? "pt-4 border-t border-dashed border-slate-200"
              : ""
          }
        >
          <Text className="text-[10px] text-slate-400 text-center">
            Computer generated invoice. No signature required.
          </Text>
        </View>
      </View>
    </View>
  );
};

export default InvoicePaper;
