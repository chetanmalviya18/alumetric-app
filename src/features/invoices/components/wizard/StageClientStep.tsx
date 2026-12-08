import { FormTextArea } from "@/core/components/FormTextArea";
import { IosGroupedSection } from "@/core/components/ios";
import { ScalePressable } from "@/core/components/motion";
import { Client } from "@/core/domain";
import { IOS_GLASS_PILL, IOS_GLASS_SURFACE } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Text, View } from "react-native";

interface StageClientStepProps {
  selectedClient: Client | null;
  clientAddress: string;
  onOpenClientPicker: () => void;
  onCreateNewClient: () => void;
  onChangeAddress: (address: string) => void;
}

export const StageClientStep = ({
  selectedClient,
  clientAddress,
  onOpenClientPicker,
  onCreateNewClient,
  onChangeAddress,
}: StageClientStepProps) => {
  return (
    <View className="gap-5">
      <IosGroupedSection
        header="Customer"
        rightHeader={
          <ScalePressable
            onPress={onCreateNewClient}
            style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
            className="flex-row items-center gap-1 py-1.5 px-3 rounded-full"
          >
            <Ionicons name="person-add-outline" size={14} color="#2b3d4f" />
            <Text className="text-[12px] font-semibold text-[#2b3d4f]">
              Add New
            </Text>
          </ScalePressable>
        }
      >
        <ScalePressable
          onPress={onOpenClientPicker}
          scaleTo={0.985}
          className="px-4 py-4 flex-row items-center justify-between"
        >
          <View className="flex-row items-center gap-3.5 flex-1 pr-3">
            <View className="h-11 w-11 rounded-full bg-[#E8EEF3] items-center justify-center">
              <Ionicons name="person" size={21} color="#2b3d4f" />
            </View>
            <View className="flex-1">
              <Text
                className={`text-[16px] font-semibold ${
                  selectedClient ? "text-black" : "text-[#8E8E93]"
                }`}
              >
                {selectedClient
                  ? selectedClient.fullName
                  : "Tap to choose a customer..."}
              </Text>
              {selectedClient ? (
                <Text className="text-[12px] text-[#8E8E93] mt-0.5">
                  {selectedClient.phoneNo || "No phone"}
                  {selectedClient.gstin ? ` • ${selectedClient.gstin}` : ""}
                </Text>
              ) : (
                <Text className="text-[12px] text-[#AEAEB2] mt-0.5">
                  Select an existing party or add new
                </Text>
              )}
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
        </ScalePressable>
      </IosGroupedSection>

      <View
        style={IOS_GLASS_SURFACE}
        className="rounded-3xl p-4"
      >
        <FormTextArea
          label="Site or Billing Address"
          placeholder="Enter full site / billing address..."
          value={clientAddress}
          onChangeText={onChangeAddress}
        />
      </View>
    </View>
  );
};
