import { MaterialIcons } from "@expo/vector-icons";
import dayjs from "dayjs";
import React from "react";
import { Text, View } from "react-native";

interface InvoicePaperProps {
  invoiceNo: string | undefined;
  date: string | undefined;
  clientName: string | undefined;
  clientAddress?: string | undefined;
  //   clientGstin?: string | undefined;
  items: any[];
  subtotal: number | undefined;
  discount?: number; // New prop
  advancePayment?: number; // New prop
  grandTotal: number | undefined;
}

const InvoicePaper = ({
  invoiceNo,
  date,
  clientName,
  clientAddress,
  //   clientGstin,
  items,
  subtotal, // This is the sum of item amounts
  discount = 0, // Default to 0 if not provided
  advancePayment = 0, // Default to 0 if not provided
  grandTotal, // This grandTotal should be the final calculated one
}: InvoicePaperProps) => {
  const SELLER = {
    name: "Jai Ambaji Aluminium & Furniture",
    address: "Plot 42, Industrial Area, Rani, Rajasthan",
    //   gstin: "08AAAAA0000A1Z5",
  };
  // Calculate final grand total based on subtotal, discount, and advance payment
  const finalGrandTotal =
    grandTotal !== undefined
      ? grandTotal
      : (subtotal || 0) - discount - advancePayment;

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
              {SELLER.name}
            </Text>
            <Text className="text-[10px] text-slate-500 leading-4 mt-0.5">
              {SELLER.address}
            </Text>
            {/* <Text className="text-[10px] text-slate-500 mt-0.5">
              GST: {SELLER.gstin}
            </Text> */}
          </View>

          {/* Buyer */}
          <View className="flex-1 items-end text-right">
            <Text className="text-[10px] uppercase tracking-widest text-slate-400 font-bold mb-1">
              Bill To
            </Text>
            <Text className="font-bold text-xs text-slate-900 text-right">
              {clientName}
            </Text>
            <Text className="text-[10px] text-slate-500 leading-4 mt-0.5 text-right">
              {clientAddress || "No Address"}
            </Text>
            {/* {clientGstin && (
              <Text className="text-[10px] text-slate-500 mt-0.5 text-right">
                GST: {clientGstin}
              </Text>
            )} */}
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
        {items.map((item, idx) => (
          <View
            key={idx}
            className="flex-row py-3 px-5 border-b border-slate-50"
          >
            <View className="flex-1 pr-2">
              <Text className="text-xs font-bold text-slate-900">
                {item.name}
              </Text>
              <Text className="text-[10px] text-slate-400 mt-0.5">
                {item.length} x {item.width}
              </Text>
            </View>

            <Text className="w-12 text-right text-xs text-slate-600">
              {item.total_sqft}
            </Text>
            <Text className="w-12 text-right text-xs text-slate-600">
              {item.quantity}
            </Text>
            <Text className="w-16 text-right text-xs text-slate-600">
              ₹{item.rate}
            </Text>
            <Text className="w-20 text-right text-xs font-bold text-slate-900">
              ₹{item.total.toLocaleString("en-IN")}
            </Text>
          </View>
        ))}
      </View>

      {/* 4. Totals Section */}
      <View className="p-5 bg-slate-50">
        <View className="ml-auto w-40">
          <View className="flex-row justify-between mb-1">
            <Text className="text-xs text-slate-500">Subtotal</Text>
            <Text className="text-xs font-medium text-slate-700">
              ₹{subtotal!.toLocaleString("en-IN")}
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
              ₹{finalGrandTotal.toLocaleString("en-IN")}
            </Text>
          </View>
        </View>
      </View>

      {/* 5. Footer Notes */}
      <View className="p-5 border-t border-slate-100">
        <Text className="text-[10px] uppercase text-slate-400 font-bold mb-1">
          Bank Details
        </Text>
        <Text className="text-[10px] text-slate-500 leading-tight">
          HDFC Bank - Rani Branch | A/C: 50100424567890 | IFSC: HDFC0000123
        </Text>
        <View className="mt-4 pt-4 border-t border-dashed border-slate-200">
          <Text className="text-[10px] text-slate-400 text-center">
            Computer generated invoice. No signature required.
          </Text>
        </View>
      </View>
    </View>
  );
};

export default InvoicePaper;
