import { IosLargeHeader, IosSearchBar } from "@/core/components/ios";
import React from "react";
import { View } from "react-native";

interface ClientsHeaderProps {
  searchQuery: string;
  onSearch: (text: string) => void;
}

const ClientsHeader = ({ searchQuery, onSearch }: ClientsHeaderProps) => {
  return (
    <View>
      <IosLargeHeader title="Customers" />
      <View className="px-4 pb-3">
        <IosSearchBar
          value={searchQuery}
          onChangeText={onSearch}
          placeholder="Search customer name, phone, or GSTIN..."
        />
      </View>
    </View>
  );
};

export default ClientsHeader;
