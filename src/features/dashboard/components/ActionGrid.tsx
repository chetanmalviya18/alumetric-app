import { IosGroupedSection, IosListRow } from "@/core/components/ios";
import { useRouter } from "expo-router";

export const ManagementGrid = () => {
  const router = useRouter();

  return (
    <IosGroupedSection header="Workshop">
      <IosListRow
        title="Quick Size Calculator"
        subtitle="Cut sizes, glass & bar lengths"
        icon="calculator"
        iconBg="#2b3d4f"
        showChevron
        onPress={() => router.push("/calculator" as any)}
      />
      <IosListRow
        title="Bills & Quotations"
        subtitle="All invoices, quotes & GST"
        icon="receipt"
        iconBg="#3A5066"
        showChevron
        onPress={() => router.push("/(tabs)/invoices")}
      />
      <IosListRow
        title="Customer Accounts"
        subtitle="Balances & recorded payments"
        icon="people"
        iconBg="#4A6580"
        showChevron
        onPress={() => router.push("/(tabs)/clients")}
      />
      <IosListRow
        title="Materials & Shop Stock"
        subtitle="Bars, leftovers & deductions"
        icon="layers"
        iconBg="#334155"
        showChevron
        onPress={() => router.push("/materials" as any)}
      />
      <IosListRow
        title="Shop Reports"
        subtitle="Monthly sales & ordered items"
        icon="bar-chart"
        iconBg="#1E293B"
        showChevron
        showDivider={false}
        onPress={() => router.push("/reports" as any)}
      />
    </IosGroupedSection>
  );
};
