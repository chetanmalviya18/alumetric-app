import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

interface InvoiceCardProps {
  id: string;
  invoiceNo: string;
  clientName: string;
  date: string;
  amount: number;
  status: "PAID" | "UNPAID";
}

export const InvoiceCard = ({
  id,
  invoiceNo,
  clientName,
  date,
  amount,
  status,
}: InvoiceCardProps) => {
  const router = useRouter();
  const isPaid = status === "PAID";

  return (
    <TouchableOpacity
      //   onPress={() => router.push(`/invoice/${id}`)}
      activeOpacity={0.7}
      className="bg-white p-4 rounded-xl border border-slate-100 shadow-md shadow-slate-200/60 mb-4"
    >
      {/* Top Row: Number & Status */}
      <View className="flex-row justify-between items-start mb-3">
        <View>
          <Text className="text-[10px] font-bold uppercase tracking-wider text-primary/60">
            {invoiceNo}
          </Text>
          <Text className="text-base font-bold text-slate-900 mt-0.5">
            {clientName}
          </Text>
        </View>

        {/* Status Chip */}
        <View
          className={`px-2.5 py-1 rounded-full ${isPaid ? "bg-green-100" : "bg-orange-100"}`}
        >
          <Text
            className={`text-[11px] font-bold uppercase tracking-tight ${isPaid ? "text-green-700" : "text-orange-700"}`}
          >
            {status}
          </Text>
        </View>
      </View>

      {/* Bottom Row: Date & Amount */}
      <View className="flex-row items-end justify-between">
        <View className="flex-row items-center gap-1">
          <MaterialIcons name="calendar-today" size={14} color="#64748b" />
          <Text className="text-xs text-slate-500">{date}</Text>
        </View>

        <View className="items-end">
          <Text className="text-lg font-extrabold text-primary">
            ₹{amount.toLocaleString("en-IN")}
          </Text>
          <View className="flex-row items-center mt-1">
            <Text className="text-[10px] font-bold text-primary/40 uppercase">
              Details
            </Text>
            <MaterialIcons
              name="chevron-right"
              size={14}
              color="rgba(43, 61, 79, 0.4)"
            />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};
