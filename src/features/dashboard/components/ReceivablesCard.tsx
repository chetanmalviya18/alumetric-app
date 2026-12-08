import { AnimatedProgressBar } from "@/core/components/motion";
import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import { StyleSheet, Text, View } from "react-native";

interface ReceivablesProps {
  total: string;
  percentPaid: string;
  totalVolume?: string;
  paidAmount?: string;
  paidSubtext?: string;
  unpaidAmount?: string;
  unpaidSubtext?: string;
}

export const ReceivablesCard = ({
  total,
  percentPaid,
  totalVolume,
  paidAmount,
  paidSubtext,
  unpaidAmount,
  unpaidSubtext,
}: ReceivablesProps) => {
  const numericPercent = parseFloat(percentPaid.replace(/[^0-9.]/g, "")) || 0;

  return (
    <View
      style={IOS_GLASS_SURFACE}
      className="rounded-3xl overflow-hidden"
    >
      <View className="p-4">
        <View className="flex-row justify-between items-start">
          <View className="flex-1 pr-3">
            <Text className="text-[13px] font-medium text-[#5E6B7A] mb-0.5">
              Pending Receivables
            </Text>
            <Text
              style={{ letterSpacing: -0.6 }}
              className="text-[31px] font-extrabold text-[#0F172A] leading-tight"
            >
              {total}
            </Text>
          </View>

          <View
            style={{
              backgroundColor: "rgba(52, 199, 89, 0.14)",
              borderWidth: 1,
              borderColor: "rgba(52, 199, 89, 0.25)",
            }}
            className="px-3 py-1 rounded-full"
          >
            <Text className="text-[12px] font-semibold text-[#248A3D]">
              {percentPaid} Collected
            </Text>
          </View>
        </View>

        <View className="mt-3.5">
          <AnimatedProgressBar
            percent={numericPercent}
            height={7}
            fillColor="#34C759"
            trackColor="rgba(43, 61, 79, 0.1)"
          />
        </View>

        {totalVolume ? (
          <Text className="text-[12px] text-[#5E6B7A] mt-2">
            Total Billed: {totalVolume}
          </Text>
        ) : null}
      </View>

      {paidAmount !== undefined && unpaidAmount !== undefined && (
        <View
          style={{
            borderTopWidth: StyleSheet.hairlineWidth,
            borderTopColor: "rgba(43, 61, 79, 0.08)",
          }}
          className="flex-row"
        >
          <View className="flex-1 px-4 py-3">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
              Paid
            </Text>
            <Text className="text-[16px] font-bold text-[#248A3D] mt-0.5">
              {paidAmount}
            </Text>
            {paidSubtext ? (
              <Text className="text-[11px] text-[#8E8E93] mt-0.5">
                {paidSubtext}
              </Text>
            ) : null}
          </View>

          <View
            style={{
              width: StyleSheet.hairlineWidth,
              backgroundColor: "rgba(43, 61, 79, 0.08)",
            }}
          />

          <View className="flex-1 px-4 py-3">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
              Unpaid
            </Text>
            <Text className="text-[16px] font-bold text-[#FF3B30] mt-0.5">
              {unpaidAmount}
            </Text>
            {unpaidSubtext ? (
              <Text className="text-[11px] text-[#8E8E93] mt-0.5">
                {unpaidSubtext}
              </Text>
            ) : null}
          </View>
        </View>
      )}
    </View>
  );
};
