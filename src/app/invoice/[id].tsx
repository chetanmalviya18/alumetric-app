import { getContainer } from "@/core/container";
import { BusinessSettings, Invoice } from "@/core/domain";
import InvoiceActionFooter from "@/features/invoices/components/InvoiceActionFooter";
import InvoicePaper from "@/features/invoices/components/InvoicePaper";
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function InvoicePreviewScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [businessSettings, setBusinessSettings] =
    useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPaid, setIsPaid] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    const invoiceId = String(id);
    const container = getContainer();

    Promise.all([
      container.invoiceService.getById(invoiceId),
      container.settingsService.getSettings(),
    ])
      .then(([loadedInvoice, loadedSettings]) => {
        if (!active) return;
        setInvoice(loadedInvoice);
        setBusinessSettings(loadedSettings);
        setIsPaid(loadedInvoice.status === "PAID");
      })
      .catch((error) => {
        if (!active) return;
        Alert.alert(
          "Error",
          error instanceof Error ? error.message : "Failed to load invoice.",
        );
        router.back();
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id, router]);

  const handleTogglePaid = async (val: boolean) => {
    if (!invoice) return;
    setIsPaid(val);
    try {
      const updated = await getContainer().invoiceService.updateStatus(
        invoice.id,
        val ? "PAID" : "UNPAID",
      );
      setInvoice(updated);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to update status.",
      );
      setIsPaid(!val);
    }
  };

  const handleSharePdf = async () => {
    if (!invoice || downloading) return;

    setDownloading(true);
    try {
      const result = await getContainer().pdfService.shareInvoicePdf(invoice);
      if (!result.shared) {
        Alert.alert("PDF Saved", `Saved locally as ${result.fileName}`);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("PDF Error", "Could not generate or share the PDF.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2b3d4f" />
      </View>
    );
  }

  if (!invoice || !businessSettings) return null;

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 bg-white border-b border-slate-200">
        <TouchableOpacity
          onPress={() => router.back()}
          className="flex-row items-center gap-2"
        >
          <MaterialIcons name="arrow-back-ios" size={20} color="#2b3d4f" />
          <Text className="text-lg font-bold text-primary">
            Invoice Preview
          </Text>
        </TouchableOpacity>
        <View
          className={`px-3 py-1 rounded-full ${isPaid ? "bg-green-100" : "bg-orange-100"}`}
        >
          <Text
            className={`font-bold text-xs uppercase ${isPaid ? "text-green-700" : "text-orange-700"}`}
          >
            {isPaid ? "PAID" : "UNPAID"}
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1 p-4"
        contentContainerStyle={{ paddingBottom: 180 }}
      >
        <InvoicePaper
          invoiceNo={invoice.invoiceNo}
          date={invoice.createdAt}
          clientName={invoice.client?.fullName || "Unknown"}
          clientAddress={invoice.clientAddress}
          clientGstin={invoice.client?.gstin}
          businessSettings={businessSettings}
          items={invoice.items || []}
          subtotal={invoice.subtotal}
          discount={invoice.discount}
          advancePayment={invoice.advancePayment}
          grandTotal={invoice.grandTotal}
        />
        <View className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex-row gap-3 items-center">
          <MaterialIcons name="info" size={20} color="#1e3a8a" />
          <Text className="text-xs text-blue-800 font-medium flex-1">
            Verify client and business details in Settings before sharing PDF.
          </Text>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0">
        <InvoiceActionFooter
          isPaid={isPaid}
          onTogglePaid={handleTogglePaid}
          onDownload={handleSharePdf}
          downloading={downloading}
        />
      </View>
    </SafeAreaView>
  );
}
