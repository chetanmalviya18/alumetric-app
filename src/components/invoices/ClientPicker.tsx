import { GetAllClients } from "@/types";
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

interface ClientPickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (client: GetAllClients) => void;
  clients: GetAllClients[];
  loading: boolean;
}
const ClientPicker = ({
  visible,
  onClose,
  onSelect,
  clients,
  loading,
}: ClientPickerProps) => {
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
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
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
                  <View>
                    <Text className="font-bold text-slate-900 text-base">
                      {item.full_name}
                    </Text>
                    <Text className="text-slate-400 text-xs">
                      {item.phone_no || "No Phone"}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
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
