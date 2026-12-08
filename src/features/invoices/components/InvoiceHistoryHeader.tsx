import {
  IosLargeHeader,
  IosSearchBar,
  IosSegmentedControl,
  IosSegmentOption,
} from "@/core/components/ios";
import { View } from "react-native";

export type InvoiceFilterType =
  | "All"
  | "Invoices"
  | "Quotes"
  | "Paid"
  | "Unpaid";

interface HeaderProps {
  searchQuery: string;
  onSearch: (text: string) => void;
  activeFilter: InvoiceFilterType;
  onFilterChange: (filter: InvoiceFilterType) => void;
}

const FILTER_OPTIONS: readonly IosSegmentOption<InvoiceFilterType>[] = [
  { key: "All", label: "All" },
  { key: "Invoices", label: "Bills" },
  { key: "Quotes", label: "Quotes" },
  { key: "Paid", label: "Paid" },
  { key: "Unpaid", label: "Unpaid" },
];

export const InvoiceHistoryHeader = ({
  searchQuery,
  onSearch,
  activeFilter,
  onFilterChange,
}: HeaderProps) => {
  return (
    <View>
      <IosLargeHeader title="Bills & Quotes" />

      <View className="px-4 pb-3 gap-3">
        <IosSearchBar
          value={searchQuery}
          onChangeText={onSearch}
          placeholder="Search customer, bill, or quote #..."
        />

        <IosSegmentedControl
          options={FILTER_OPTIONS}
          selectedKey={activeFilter}
          onChange={onFilterChange}
          scrollable
          compact
        />
      </View>
    </View>
  );
};
