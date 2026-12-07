import { MaterialIcons } from "@expo/vector-icons";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

type FilterType = "All" | "Paid" | "Unpaid";

interface HeaderProps {
  searchQuery: string;
  onSearch: (text: string) => void;
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

interface TabButtonProps {
  title: FilterType;
  isActive: boolean;
  onPress: (title: FilterType) => void;
}

const TabButton = ({ title, isActive, onPress }: TabButtonProps) => (
  <TouchableOpacity
    onPress={() => onPress(title)}
    className={`flex-1 items-center justify-center rounded-lg py-1.5 ${isActive ? "bg-white border border-slate-200" : ""}`}
  >
    <Text
      className={`text-sm font-bold ${isActive ? "text-primary" : "text-slate-400"}`}
    >
      {title}
    </Text>
  </TouchableOpacity>
);

export const InvoiceHistoryHeader = ({
  searchQuery,
  onSearch,
  activeFilter,
  onFilterChange,
}: HeaderProps) => {
  return (
    <View className="bg-white/95 sticky top-0 z-20 px-4 pt-4 pb-2 border-b border-slate-50 shadow-sm shadow-slate-100/50">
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
      </View>

      {/* Segmented Filter Tabs */}
      <View className="h-11 flex-row items-center bg-slate-100 rounded-xl p-1 mb-2">
        <TabButton
          title="All"
          isActive={activeFilter === "All"}
          onPress={onFilterChange}
        />
        <TabButton
          title="Paid"
          isActive={activeFilter === "Paid"}
          onPress={onFilterChange}
        />
        <TabButton
          title="Unpaid"
          isActive={activeFilter === "Unpaid"}
          onPress={onFilterChange}
        />
      </View>
    </View>
  );
};
