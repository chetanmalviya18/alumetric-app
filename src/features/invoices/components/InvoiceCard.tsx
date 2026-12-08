import { ScalePressable } from "@/core/components/motion";
import { DocumentType } from "@/core/domain";
import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

interface InvoiceCardProps {
  id: string;
  invoiceNo: string;
  docType?: DocumentType;
  clientName: string;
  date: string;
  amount: number;
  status: "PAID" | "UNPAID";
}

export const InvoiceCard = ({
  id,
  invoiceNo,
  docType = "INVOICE",
  clientName,
  date,
  amount,
  status,
}: InvoiceCardProps) => {
  const router = useRouter();
  const isQuote = docType === "QUOTE";
  const isPaid = status === "PAID";
  const initial = clientName.trim().charAt(0).toUpperCase() || "C";

  const badgeBg = isQuote ? "#E8EEF3" : isPaid ? "#E8F8ED" : "#FFEBEA";
  const badgeColor = isQuote ? "#2b3d4f" : isPaid ? "#248A3D" : "#FF3B30";
  const badgeText = isQuote ? "Quote" : isPaid ? "Paid" : "Unpaid";

  return (
    <ScalePressable
      onPress={() => router.push(`/invoice/${id}`)}
      scaleTo={0.98}
      containerClassName="mb-3"
      style={IOS_GLASS_SURFACE}
      className="p-4 rounded-3xl"
    >
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-row items-center gap-3 flex-1 pr-2">
          <View className="h-11 w-11 rounded-full bg-[#E8EEF3] items-center justify-center">
            <Text className="text-[15px] font-bold text-[#2b3d4f]">
              {initial}
            </Text>
          </View>
          <View className="flex-1">
            <Text
              numberOfLines={1}
              className="text-[15px] font-bold text-[#0F172A]"
            >
              {clientName}
            </Text>
            <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
              {invoiceNo} • {date}
            </Text>
          </View>
        </View>

        <View className="items-end">
          <Text className="text-[16px] font-bold text-[#0F172A]">
            ₹{amount.toLocaleString("en-IN")}
          </Text>
          <View
            style={{ backgroundColor: badgeBg }}
            className="px-2.5 py-0.5 rounded-full mt-1"
          >
            <Text
              style={{ color: badgeColor }}
              className="text-[11px] font-bold uppercase"
            >
              {badgeText}
            </Text>
          </View>
        </View>

        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
      </View>
    </ScalePressable>
  );
};
