import { ScalePressable } from "@/core/components/motion";
import { getContainer } from "@/core/container";
import {
  BusinessSettings,
  calculateTotalSqftSum,
  Invoice,
} from "@/core/domain";
import {
  IOS_AMBIENT_GRADIENT,
  IOS_GLASS_PILL,
  IOS_GLASS_SURFACE,
} from "@/core/theme/colors";
import InvoiceActionFooter from "@/features/invoices/components/InvoiceActionFooter";
import InvoicePaper from "@/features/invoices/components/InvoicePaper";
import { Ionicons } from "@expo/vector-icons";
import dayjs from "dayjs";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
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
  const [converting, setConverting] = useState(false);
  const [includeDiagrams, setIncludeDiagrams] = useState(true);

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
          error instanceof Error ? error.message : "Failed to load document.",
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
      const result = await getContainer().pdfService.shareInvoicePdf(invoice, {
        includeDiagrams,
      });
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

  const handleShareMeasurementPlan = async () => {
    if (!invoice || downloading) return;
    setDownloading(true);
    try {
      await getContainer().pdfService.shareMeasurementPlanPdf(invoice);
    } catch (error) {
      Alert.alert(
        "PDF Error",
        error instanceof Error
          ? error.message
          : "Could not export measurement plan.",
      );
    } finally {
      setDownloading(false);
    }
  };

  const handleConvertToInvoice = async () => {
    if (!invoice || converting) return;
    setConverting(true);
    try {
      const created = await getContainer().invoiceService.convertQuoteToInvoice(
        invoice.id,
      );
      Alert.alert(
        "Converted",
        `Created Invoice ${created.invoiceNo} from ${invoice.invoiceNo}.`,
        [
          {
            text: "Open Invoice",
            onPress: () => router.replace(`/invoice/${created.id}`),
          },
        ],
      );
    } catch (error) {
      Alert.alert(
        "Conversion Failed",
        error instanceof Error ? error.message : "Could not convert quote.",
      );
    } finally {
      setConverting(false);
    }
  };

  if (loading) {
    return (
      <LinearGradient
        colors={IOS_AMBIENT_GRADIENT}
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        <ActivityIndicator size="large" color="#2b3d4f" />
      </LinearGradient>
    );
  }

  if (!invoice || !businessSettings) return null;

  const isQuote = invoice.docType === "QUOTE";
  const badgeBg = isQuote ? "#E8EEF3" : isPaid ? "#E8F8ED" : "#FFEBEA";
  const badgeColor = isQuote ? "#2b3d4f" : isPaid ? "#248A3D" : "#FF3B30";
  const totalSqft = calculateTotalSqftSum(invoice.items ?? []);

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        {/* Floating Liquid Glass Header */}
        <View className="flex-row items-center justify-between px-4 py-2.5">
          <ScalePressable
            onPress={() => router.back()}
            hitSlop={8}
            style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
            className="flex-row items-center pl-2.5 pr-3.5 py-2 rounded-full"
          >
            <Ionicons name="chevron-back" size={20} color="#2b3d4f" />
            <Text className="text-[14px] font-semibold text-[#2b3d4f] ml-0.5">
              Back
            </Text>
          </ScalePressable>

          <Text className="text-[17px] font-bold text-[#0F172A]">
            {isQuote ? "Quotation Preview" : "Bill Preview"}
          </Text>

          <View className="min-w-[76px] items-end">
            <View
              style={{ backgroundColor: badgeBg }}
              className="px-3 py-1.5 rounded-full"
            >
              <Text
                style={{ color: badgeColor }}
                className="font-bold text-[11px] uppercase"
              >
                {isQuote ? "QUOTE" : isPaid ? "PAID" : "UNPAID"}
              </Text>
            </View>
          </View>
        </View>

        <ScrollView
          className="flex-1 px-4 pt-2"
          contentContainerStyle={{ paddingBottom: 200 }}
        >
          <Animated.View entering={FadeInDown.duration(220)}>
            {isQuote && (
              <View
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-4 mb-3.5"
              >
                <View className="flex-row items-start justify-between gap-3">
                  <View className="flex-1 pr-2">
                    <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
                      Estimate For
                    </Text>
                    <Text
                      numberOfLines={1}
                      className="text-[18px] font-extrabold text-[#0F172A] mt-0.5"
                    >
                      {invoice.client?.fullName || "Customer"}
                    </Text>
                    <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
                      {invoice.invoiceNo} •{" "}
                      {dayjs(invoice.createdAt).format("DD MMM YYYY")}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-[10px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
                      Estimated Total
                    </Text>
                    <Text className="text-[21px] font-extrabold text-[#2b3d4f] mt-0.5">
                      ₹{invoice.grandTotal.toLocaleString("en-IN")}
                    </Text>
                  </View>
                </View>

                <View className="bg-[#F1F5F9] rounded-2xl px-3.5 py-2.5 mt-3 flex-row items-center justify-between">
                  <Text className="text-[12px] font-semibold text-[#5E6B7A]">
                    {invoice.items?.length ?? 0} item(s) • {totalSqft.toFixed(2)}{" "}
                    sq.ft
                  </Text>
                  <View className="bg-[#E8F8ED] px-2.5 py-1 rounded-full">
                    <Text className="text-[11px] font-bold text-[#248A3D]">
                      Ready for Approval
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Fabrication Plan & Diagram Shortcuts */}
            <View className="flex-row gap-2.5 mb-3">
              <ScalePressable
                onPress={() =>
                  router.push({
                    pathname: "/invoice/material-plan",
                    params: { invoiceId: invoice.id, title: invoice.invoiceNo },
                  } as any)
                }
                containerClassName="flex-1"
                style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
                className="rounded-full py-3 px-3 flex-row items-center justify-center gap-1.5"
              >
                <Ionicons name="cube-outline" size={17} color="#2b3d4f" />
                <Text className="text-[13px] font-semibold text-[#2b3d4f]">
                  Material Plan
                </Text>
              </ScalePressable>
              <ScalePressable
                onPress={handleShareMeasurementPlan}
                containerClassName="flex-1"
                style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
                className="rounded-full py-3 px-3 flex-row items-center justify-center gap-1.5"
              >
                <Ionicons name="resize-outline" size={17} color="#2b3d4f" />
                <Text className="text-[13px] font-semibold text-[#2b3d4f]">
                  Size &amp; Drawing PDF
                </Text>
              </ScalePressable>
            </View>

            <View
              style={IOS_GLASS_SURFACE}
              className="rounded-3xl px-4 py-2.5 mb-3.5 flex-row items-center justify-between"
            >
              <Text className="text-[14px] font-semibold text-[#0F172A]">
                Show Window Drawings in PDF
              </Text>
              <Switch
                value={includeDiagrams}
                onValueChange={(val) => {
                  try {
                    void Haptics.selectionAsync();
                  } catch {
                    // Ignore on unsupported platforms
                  }
                  setIncludeDiagrams(val);
                }}
                trackColor={{ false: "#E2E8F0", true: "#34C759" }}
                thumbColor="#FFFFFF"
              />
            </View>
          </Animated.View>

          <InvoicePaper
            invoiceNo={invoice.invoiceNo}
            docType={invoice.docType}
            date={invoice.createdAt}
            clientName={invoice.client?.fullName || "Unknown"}
            clientAddress={invoice.clientAddress}
            clientGstin={invoice.client?.gstin}
            businessSettings={businessSettings}
            items={invoice.items || []}
            subtotal={invoice.subtotal}
            extraCharges={invoice.extraCharges}
            discount={invoice.discount}
            gstMode={invoice.gstMode}
            gstRate={invoice.gstRate}
            gstAmount={invoice.gstAmount}
            advancePayment={invoice.advancePayment}
            grandTotal={invoice.grandTotal}
            termsText={invoice.termsText}
          />

          <View className="p-4 rounded-3xl bg-[#E8EEF3] flex-row gap-3 items-center">
            <Ionicons
              name="information-circle-outline"
              size={20}
              color="#2b3d4f"
            />
            <Text className="text-[12px] text-[#2b3d4f] font-medium flex-1">
              Check customer and shop details in Settings before sharing the PDF.
            </Text>
          </View>
        </ScrollView>

        <InvoiceActionFooter
          docType={invoice.docType}
          isPaid={isPaid}
          onTogglePaid={handleTogglePaid}
          onDownload={handleSharePdf}
          onConvertToInvoice={handleConvertToInvoice}
          converting={converting}
          downloading={downloading}
        />
      </SafeAreaView>
    </LinearGradient>
  );
}
