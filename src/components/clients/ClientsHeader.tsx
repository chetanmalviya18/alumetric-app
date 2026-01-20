import { MaterialIcons } from "@expo/vector-icons";
import React from "react";
import { TextInput, View } from "react-native";

interface ClientsHeaderProps {
  searchQuery: string;
  onSearch: (text: string) => void;
}

const ClientsHeader = ({ searchQuery, onSearch }: ClientsHeaderProps) => {
  return (
    <View className="bg-white/95 sticky top-0 z-20 px-4 pt-4 pb-2 border-b border-slate-50 shadow-sm shadow-slate-100/50">
      {/* Title Row */}
      {/* <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-3">
          <View className="p-2 rounded-xl bg-primary/10">
            <MaterialIcons name="menu" size={24} color="#2b3d4f" />
          </View>
          <Text className="text-2xl font-extrabold tracking-tight text-primary">
            Clients
          </Text>
        </View>
        <TouchableOpacity className="h-10 w-10 items-center justify-center rounded-full bg-slate-100">
          <MaterialIcons name="tune" size={22} color="#2b3d4f" />
        </TouchableOpacity>
      </View> */}

      {/* Search Input */}
      <View className="flex-row items-center bg-slate-100 rounded-xl border-2 border-transparent focus:border-primary/30 h-12 mb-2 px-3">
        <MaterialIcons name="search" size={20} color="#9ca3af" />
        <TextInput
          className="flex-1 ml-3 text-base font-medium text-slate-900"
          placeholder="Search by name or GSTIN..."
          placeholderTextColor="#9ca3af"
          value={searchQuery}
          onChangeText={onSearch}
        />
      </View>
    </View>
  );
};

export default ClientsHeader;
