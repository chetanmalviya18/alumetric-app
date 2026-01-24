import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface ActionFooterProps {
  // onShare: () => void;
  onDownload: () => void;
  isPaid: boolean;
  onTogglePaid: (val: boolean) => void;
  downloading: boolean;
}

const InvoiceActionFooter = ({
  // onShare,
  downloading,
  onDownload,
  isPaid,
  onTogglePaid,
}: ActionFooterProps) => {
  return (
    <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-100 p-4 pb-8 shadow-2xl">
      {/* Toggle Paid */}
      <View className="flex-row items-center justify-between mb-4 px-1">
        <View>
          <Text className="text-sm font-bold text-slate-900">Mark as Paid</Text>
          <Text className="text-[11px] text-slate-500">
            Record this payment immediately
          </Text>
        </View>
        <Switch
          value={isPaid}
          onValueChange={onTogglePaid}
          trackColor={{ false: "#e2e8f0", true: "#4ade80" }}
          thumbColor={"white"}
        />
      </View>

      {/* Action Buttons */}
      <View className="flex-row gap-3">
        {/* <TouchableOpacity
          onPress={onShare}
          className="flex-1 bg-[#25D366] py-3.5 rounded-xl flex-row items-center justify-center gap-2 shadow-sm active:opacity-90"
        >
          <FontAwesome name="whatsapp" size={20} color={"white"} />
          <Text className="text-white font-bold text-sm">WhatsApp</Text>
        </TouchableOpacity> */}

        <TouchableOpacity
          onPress={onDownload}
          className="flex-1 bg-primary py-3.5 rounded-xl flex-row items-center justify-center gap-2 shadow-sm active:opacity-90"
        >
          {downloading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <>
              <MaterialIcons name="download" size={20} color="white" />
              <Text className="text-white font-bold text-sm">Download PDF</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default InvoiceActionFooter;
