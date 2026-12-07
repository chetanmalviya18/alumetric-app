import { FormTextArea } from "@/core/components/FormTextArea";
import { Client } from "@/core/domain";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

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
      <View>
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Select Client
          </Text>
          <TouchableOpacity
            onPress={onCreateNewClient}
            className="flex-row items-center gap-1"
          >
            <MaterialIcons name="person-add" size={15} color="#2b3d4f" />
            <Text className="text-xs font-bold text-primary">
              Add New Client
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={onOpenClientPicker}
          activeOpacity={0.75}
          className="bg-white border border-slate-200 rounded-xl p-4 flex-row items-center justify-between shadow-sm"
        >
          <View className="flex-row items-center gap-3 flex-1 pr-3">
            <View className="h-11 w-11 rounded-full bg-slate-100 items-center justify-center">
              <MaterialIcons name="person" size={22} color="#2b3d4f" />
            </View>
            <View className="flex-1">
              <Text
                className={`text-base font-bold ${
                  selectedClient ? "text-primary" : "text-slate-400"
                }`}
              >
                {selectedClient
                  ? selectedClient.fullName
                  : "Tap to choose a client..."}
              </Text>
              {selectedClient && (
                <Text className="text-xs text-slate-500 mt-0.5">
                  {selectedClient.phoneNo || "No phone"}
                  {selectedClient.gstin ? ` • ${selectedClient.gstin}` : ""}
                </Text>
              )}
            </View>
          </View>
          <MaterialIcons name="expand-more" size={24} color="#64748b" />
        </TouchableOpacity>
      </View>

      <View className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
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
