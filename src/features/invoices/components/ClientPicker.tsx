import { Client } from "@/core/domain";
import { GetAllClients } from "@/core/types";
import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export type PickerClient = Client | GetAllClients;

interface ClientPickerProps<T extends PickerClient = PickerClient> {
  visible: boolean;
  onClose: () => void;
  onSelect: (client: T) => void;
  clients: T[];
  loading: boolean;
}

const getClientDisplayName = (client: PickerClient): string =>
  "fullName" in client ? client.fullName : client.full_name;

const getClientDisplayPhone = (client: PickerClient): string | null =>
  "phoneNo" in client ? client.phoneNo : client.phone_no || null;

const getClientGstin = (client: PickerClient): string | null =>
  "gstin" in client ? client.gstin : null;

const ClientPicker = <T extends PickerClient = PickerClient>({
  visible,
  onClose,
  onSelect,
  clients,
  loading,
}: ClientPickerProps<T>) => {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white rounded-t-3xl h-[70%] p-6">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-xl font-bold text-primary">
              Select Client
            </Text>
            <TouchableOpacity
              onPress={onClose}
              className="p-2 bg-slate-100 rounded-full"
            >
              <MaterialIcons name="close" size={20} color="#64748b" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator size="large" color="#2b3d4f" />
          ) : (
            <FlatList
              data={clients}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const name = getClientDisplayName(item);
                const phone = getClientDisplayPhone(item);
                const gstin = getClientGstin(item);

                return (
                  <TouchableOpacity
                    className="p-4 border-b border-slate-100 flex-row items-center gap-3"
                    onPress={() => {
                      onSelect(item);
                      onClose();
                    }}
                  >
                    <View className="h-10 w-10 rounded-full bg-slate-100 items-center justify-center">
                      <MaterialIcons name="person" size={20} color="#64748b" />
                    </View>
                    <View className="flex-1">
                      <Text className="font-bold text-slate-900 text-base">
                        {name}
                      </Text>
                      <Text className="text-slate-400 text-xs">
                        {phone || "No Phone"}
                        {gstin ? ` • GSTIN: ${gstin}` : ""}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text className="text-center text-slate-400 mt-10">
                  No clients found.
                </Text>
              }
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

export default ClientPicker;
