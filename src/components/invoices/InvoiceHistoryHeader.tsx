import { MaterialIcons } from "@expo/vector-icons";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

type FilterType = "All" | "Paid" | "Unpaid";

interface HeaderProps {
  searchQuery: string;
  onSearch: (text: string) => void;
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export const InvoiceHistoryHeader = ({
  searchQuery,
  onSearch,
  activeFilter,
  onFilterChange,
}: HeaderProps) => {
  // Helper for Tab Button style
  const TabButton = ({ title }: { title: FilterType }) => {
    const isActive = activeFilter === title;
    return (
      <TouchableOpacity
        onPress={() => onFilterChange(title)}
        className={`flex-1 items-center justify-center rounded-lg py-1.5 ${isActive ? "bg-white shadow-sm" : ""}`}
      >
        <Text
          className={`text-sm font-bold ${isActive ? "text-primary" : "text-slate-400"}`}
        >
          {title}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View className="bg-white/95 sticky top-0 z-20 px-4 pt-4 pb-2 border-b border-slate-50 shadow-sm shadow-slate-100/50">
      {/* Title Row */}
      {/* <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary">
            <MaterialIcons name="description" size={24} color="white" />
          </View>
          <Text className="text-xl font-bold tracking-tight text-primary">
            Invoice History
          </Text>
        </View>
        <TouchableOpacity className="h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100">
          <MaterialIcons name="search" size={24} color="#2b3d4f" />
        </TouchableOpacity>
      </View> */}

      {/* Search Bar */}
      <View className="flex-row items-center bg-slate-100 rounded-xl border border-transparent focus:border-primary/30 h-11 mb-4 px-3">
        <MaterialIcons name="search" size={20} color="#9ca3af" />
        <TextInput
          className="flex-1 ml-3 text-sm font-medium text-slate-900 h-full"
          placeholder="Search client or invoice #..."
          placeholderTextColor="#9ca3af"
          value={searchQuery}
          onChangeText={onSearch}
        />
        {/* <MaterialIcons name="tune" size={20} color="#9ca3af" /> */}
      </View>

      {/* Segmented Filter Tabs */}
      <View className="h-11 flex-row items-center bg-slate-100 rounded-xl p-1 mb-2">
        <TabButton title="All" />
        <TabButton title="Paid" />
        <TabButton title="Unpaid" />
      </View>
    </View>
  );
};
