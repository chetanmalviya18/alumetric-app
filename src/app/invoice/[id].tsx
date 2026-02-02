import InvoicePaper from "@/components/invoices/InvoicePaper";
import InvoiceActionFooter from "@/components/ui/InvoiceActionFooter";
import InvoiceService from "@/services/invoice.service";
import { Invoice } from "@/types";
import { MaterialIcons } from "@expo/vector-icons";
import { File, Paths } from "expo-file-system";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function InvoicePreviewScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPaid, setIsPaid] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (id) loadInvoice(id as string);
  }, [id]);

  const loadInvoice = async (invoiceId: string) => {
    try {
      const res = await InvoiceService.getById(invoiceId);
      setInvoice(res.data);
      setIsPaid(res.data.status === "PAID");
    } catch (e) {
      Alert.alert("Error", "Failed to load invoice.");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePaid = async (val: boolean) => {
    setIsPaid(val);
    try {
      await InvoiceService.updateStatus(id as string, val ? "PAID" : "UNPAID");
    } catch (e) {
      Alert.alert("Error", "Failed to update status.");
      setIsPaid(!val);
    }
  };

  const handleDownload = async () => {
    if (!invoice || downloading) return;

    setDownloading(true);
    try {
      const fileName = `Invoice-${invoice.invoiceNo}.pdf`;
      const targetFile = new File(Paths.cache, fileName);

      if (targetFile.exists) {
        targetFile.delete();
      }

      if (!targetFile.parentDirectory.exists) {
        targetFile.parentDirectory.create();
      }

      const downloadUrl = InvoiceService.getPdfUrl(id as string);
      // console.log("Downloading from:", downloadUrl);
      await File.downloadFileAsync(downloadUrl, targetFile);
      // console.log("File saved to:", targetFile.uri);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(targetFile.uri, {
          UTI: ".pdf",
          mimeType: "application/pdf",
          dialogTitle: `Invoice #${invoice.invoiceNo}`,
        });
      } else {
        Alert.alert("Success", "PDF saved!");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Download Failed", "Could not save the PDF.");
    } finally {
      setDownloading(false);
    }
  };

  // const handleShare = async () => {
  //   Share.share({
  //     message: `Here is your invoice #${invoice?.invoiceNo} from Mahaveer Aluminium for ₹${invoice?.grandTotal}.`,
  //   });
  // };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2b3d4f" />
      </View>
    );
  }

  if (!invoice) return null;

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between p-4 bg-white border-b border-slate-200">
        <View className="flex-row items-center gap-2">
          <MaterialIcons
            name="arrow-back-ios"
            size={20}
            color="#2b3d4f"
            onPress={() => router.back()}
          />
          <Text className="text-lg font-bold text-primary">
            Invoice Preview
          </Text>
        </View>
        <Text className="text-primary font-bold text-sm px-3 py-1 bg-slate-100 rounded-lg overflow-hidden">
          Edit
        </Text>
      </View>

      <ScrollView
        className="flex-1 p-4"
        contentContainerStyle={{ paddingBottom: 180 }}
      >
        <InvoicePaper
          invoiceNo={invoice.invoiceNo}
          date={invoice.createdAt}
          clientName={invoice.client?.full_name || "Unknown"}
          clientAddress={invoice?.clientAddress}
          // clientGstin={invoice.client?.gstin}
          items={invoice.items || []}
          subtotal={Number(invoice.subtotal)}
          discount={Number(invoice.discount || 0)} // Pass discount
          advancePayment={Number(invoice.advance_payment || 0)} // Pass advance payment
          grandTotal={Number(invoice.grandTotal)}
        />
        <View className="p-4 rounded-xl bg-blue-50 border border-blue-100 flex-row gap-3 items-center">
          <MaterialIcons name="info" size={20} color="#1e3a8a" />
          <Text className="text-xs text-blue-800 font-medium flex-1">
            Verify GST numbers before finalizing.
          </Text>
        </View>
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0">
        <InvoiceActionFooter
          isPaid={isPaid}
          onTogglePaid={handleTogglePaid}
          onDownload={handleDownload}
          downloading={downloading}
          // onShare={handleShare}
        />
      </View>
    </SafeAreaView>
  );
}
