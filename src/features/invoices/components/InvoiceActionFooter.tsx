import { IosPrimaryButton } from "@/core/components/ios";
import { ScalePressable } from "@/core/components/motion";
import { DocumentType } from "@/core/domain";
import { IOS_GLASS_DOCK } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { ActivityIndicator, Switch, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface ActionFooterProps {
  docType?: DocumentType;
  onDownload: () => void;
  isPaid: boolean;
  onTogglePaid: (val: boolean) => void;
  onConvertToInvoice?: () => void;
  converting?: boolean;
  downloading: boolean;
}

const InvoiceActionFooter = ({
  docType = "INVOICE",
  downloading,
  onDownload,
  isPaid,
  onTogglePaid,
  onConvertToInvoice,
  converting = false,
}: ActionFooterProps) => {
  const isQuote = docType === "QUOTE";
  const insets = useSafeAreaInsets();

  const handleTogglePaid = (val: boolean) => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // Ignore on unsupported platforms
    }
    onTogglePaid(val);
  };

  return (
    <View
      style={[
        IOS_GLASS_DOCK,
        {
          position: "absolute",
          left: 16,
          right: 16,
          bottom: Math.max(insets.bottom, 12),
          borderRadius: 32,
          padding: 14,
        },
      ]}
    >
      {!isQuote && (
        <View className="flex-row items-center justify-between mb-3 px-1.5">
          <View>
            <Text className="text-[15px] font-semibold text-[#0F172A]">
              Mark as Paid
            </Text>
            <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
              Record this payment immediately
            </Text>
          </View>
          <Switch
            value={isPaid}
            onValueChange={handleTogglePaid}
            trackColor={{ false: "#E2E8F0", true: "#34C759" }}
            thumbColor="#FFFFFF"
          />
        </View>
      )}

      <View className="flex-row gap-2.5">
        {isQuote && onConvertToInvoice && (
          <ScalePressable
            onPress={onConvertToInvoice}
            disabled={converting}
            containerClassName="flex-1"
            style={{
              backgroundColor: "#34C759",
              borderRadius: 999,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.28)",
              shadowColor: "#1e7e34",
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.18,
              shadowRadius: 12,
              elevation: 5,
            }}
            className="h-[52px] rounded-full flex-row items-center justify-center gap-2 px-4"
          >
            {converting ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <>
                <Ionicons
                  name="swap-horizontal-outline"
                  size={19}
                  color="#FFFFFF"
                />
                <Text className="text-white font-semibold text-[15px]">
                  Convert to Bill
                </Text>
              </>
            )}
          </ScalePressable>
        )}

        <View className="flex-1">
          <IosPrimaryButton
            title={isQuote ? "Share Quote PDF" : "Share PDF"}
            icon="share-outline"
            loading={downloading}
            onPress={onDownload}
            variant="primary"
          />
        </View>
      </View>
    </View>
  );
};

export default InvoiceActionFooter;
