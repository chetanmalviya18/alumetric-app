import {
  IosGroupedSection,
  IosPrimaryButton,
  IosSegmentedControl,
  IosSegmentOption,
} from "@/core/components/ios";
import { ScalePressable } from "@/core/components/motion";
import ScreenHeader from "@/core/components/ScreenHeader";
import { getContainer } from "@/core/container";
import { PaymentMethod } from "@/core/domain";
import {
  COLORS,
  HERO_GRADIENT,
  IOS_AMBIENT_GRADIENT,
  IOS_GLASS_PILL,
  IOS_GLASS_SURFACE,
} from "@/core/theme/colors";
import { ClientLedgerSummary } from "@/features/clients/services/PaymentLedgerService";
import { Ionicons } from "@expo/vector-icons";
import dayjs from "dayjs";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type LedgerTab = "docs" | "payments";

const PAYMENT_METHODS: PaymentMethod[] = [
  "CASH",
  "UPI",
  "BANK",
  "CHEQUE",
  "OTHER",
];

export default function ClientDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [ledger, setLedger] = useState<ClientLedgerSummary | null>(null);
  const [activeTab, setActiveTab] = useState<LedgerTab>("docs");

  // Record payment modal
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payAmountText, setPayAmountText] = useState("");
  const [payMethod, setPayMethod] = useState<PaymentMethod>("CASH");
  const [payInvoiceId, setPayInvoiceId] = useState<string | null>(null);
  const [payNote, setPayNote] = useState("");
  const [savingPay, setSavingPay] = useState(false);

  const loadLedger = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await getContainer().paymentLedgerService.getClientLedger(
        String(id),
      );
      setLedger(data);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to load client ledger.",
      );
      router.back();
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useFocusEffect(
    useCallback(() => {
      loadLedger();
    }, [loadLedger]),
  );

  const handleRecordPayment = async () => {
    if (!id) return;
    const amount = parseFloat(payAmountText);
    if (!Number.isFinite(amount) || amount <= 0) {
      Alert.alert("Invalid Amount", "Enter a payment amount greater than 0.");
      return;
    }

    setSavingPay(true);
    try {
      await getContainer().paymentLedgerService.recordPayment({
        clientId: String(id),
        invoiceId: payInvoiceId,
        amount,
        method: payMethod,
        note: payNote,
      });
      setPayModalOpen(false);
      setPayAmountText("");
      setPayNote("");
      setPayInvoiceId(null);
      await loadLedger();
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Could not record payment.",
      );
    } finally {
      setSavingPay(false);
    }
  };

  const handleDeletePayment = (paymentId: string) => {
    Alert.alert("Delete Payment", "Remove this payment record?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await getContainer().paymentLedgerService.deletePayment(paymentId);
            await loadLedger();
          } catch {
            Alert.alert("Error", "Could not delete payment record.");
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
        <SafeAreaView className="flex-1" edges={["top"]}>
          <ScreenHeader title="Customer Account" />
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  if (!ledger) return null;

  const { client, invoices, quotes, payments } = ledger;
  const allDocs = [...invoices, ...quotes].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  const unpaidInvoices = invoices.filter((inv) => inv.status === "UNPAID");

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ScreenHeader title={client.fullName} />

        <ScrollView
          className="flex-1 px-4 pt-3"
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          {/* Customer Meta */}
          <Animated.View
            entering={FadeInDown.duration(220)}
            style={IOS_GLASS_SURFACE}
            className="rounded-3xl p-4 mb-4 flex-row items-center gap-3.5"
          >
            <View className="h-12 w-12 rounded-full bg-[#E8EEF3] items-center justify-center">
              <Text className="text-[17px] font-bold text-[#2b3d4f]">
                {client.fullName.trim().charAt(0).toUpperCase() || "C"}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-[17px] font-bold text-[#0F172A]">
                {client.fullName}
              </Text>
              <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
                {client.phoneNo || "No phone"}
                {client.gstin ? ` • GSTIN: ${client.gstin}` : ""}
              </Text>
            </View>
          </Animated.View>

          {/* Financial KPIs */}
          <IosGroupedSection header="Account Summary" className="mb-4">
            <View className="flex-row py-4 px-2">
              <View className="flex-1 items-center px-1">
                <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
                  Total Billed
                </Text>
                <Text className="text-[16px] font-bold text-[#0F172A] mt-1">
                  ₹{ledger.totalBilled.toLocaleString("en-IN")}
                </Text>
              </View>
              <View
                style={{
                  width: StyleSheet.hairlineWidth,
                  backgroundColor: "rgba(43, 61, 79, 0.08)",
                }}
              />
              <View className="flex-1 items-center px-1">
                <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#248A3D]">
                  Paid
                </Text>
                <Text className="text-[16px] font-bold text-[#248A3D] mt-1">
                  ₹{ledger.totalPaid.toLocaleString("en-IN")}
                </Text>
              </View>
              <View
                style={{
                  width: StyleSheet.hairlineWidth,
                  backgroundColor: "rgba(43, 61, 79, 0.08)",
                }}
              />
              <View className="flex-1 items-center px-1">
                <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#FF3B30]">
                  Balance Due
                </Text>
                <Text className="text-[16px] font-bold text-[#FF3B30] mt-1">
                  ₹{ledger.balanceDue.toLocaleString("en-IN")}
                </Text>
              </View>
            </View>
          </IosGroupedSection>

          {/* Quick Actions */}
          <View className="flex-row gap-3 mb-5">
            <ScalePressable
              onPress={() => setPayModalOpen(true)}
              containerClassName="flex-1"
              style={{
                borderRadius: 999,
                overflow: "hidden",
                shadowColor: "#1e2b38",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.16,
                shadowRadius: 12,
                elevation: 5,
              }}
            >
              <LinearGradient
                colors={HERO_GRADIENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.24)",
                  paddingVertical: 13,
                  paddingHorizontal: 14,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                }}
              >
                <Ionicons name="cash-outline" size={18} color="#FFFFFF" />
                <Text className="text-white text-[13px] font-semibold">
                  Record Payment
                </Text>
              </LinearGradient>
            </ScalePressable>
            <ScalePressable
              onPress={() =>
                router.push({
                  pathname: "/invoice/material-plan",
                  params: { clientId: client.id, title: client.fullName },
                } as any)
              }
              containerClassName="flex-1"
              style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
              className="py-3.5 px-4 rounded-full flex-row items-center justify-center gap-2"
            >
              <Ionicons name="cube-outline" size={18} color="#2b3d4f" />
              <Text className="text-[#2b3d4f] text-[13px] font-semibold">
                Material Plan
              </Text>
            </ScalePressable>
          </View>

          {/* Tabs */}
          <View className="mb-4">
            <IosSegmentedControl
              options={
                [
                  {
                    key: "docs",
                    label: `Quotes & Bills (${allDocs.length})`,
                  },
                  {
                    key: "payments",
                    label: `Payments (${payments.length})`,
                  },
                ] as readonly IosSegmentOption<LedgerTab>[]
              }
              selectedKey={activeTab}
              onChange={setActiveTab}
            />
          </View>

          {activeTab === "docs" ? (
            allDocs.length === 0 ? (
              <Text className="text-center text-[#5E6B7A] text-[13px] py-8">
                No quotes or bills for this customer yet.
              </Text>
            ) : (
              <IosGroupedSection>
                {allDocs.map((doc, idx) => {
                  const isQuote = doc.docType === "QUOTE";
                  const isPaid = doc.status === "PAID";
                  const tagBg = isQuote
                    ? "#E8EEF3"
                    : isPaid
                      ? "#E8F8ED"
                      : "#FFEBEA";
                  const tagColor = isQuote
                    ? "#2b3d4f"
                    : isPaid
                      ? "#248A3D"
                      : "#FF3B30";

                  return (
                    <View key={doc.id}>
                      <TouchableOpacity
                        onPress={() => router.push(`/invoice/${doc.id}`)}
                        className="px-4 py-3.5 flex-row justify-between items-center"
                      >
                        <View>
                          <Text className="text-[14px] font-bold text-[#0F172A]">
                            {doc.invoiceNo}
                          </Text>
                          <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
                            {dayjs(doc.createdAt).format("DD MMM YYYY")}
                          </Text>
                        </View>
                        <View className="flex-row items-center gap-2.5">
                          <View className="items-end">
                            <Text className="text-[15px] font-bold text-[#0F172A]">
                              ₹{doc.grandTotal.toLocaleString("en-IN")}
                            </Text>
                            <View
                              style={{ backgroundColor: tagBg }}
                              className="px-2 py-0.5 rounded-full mt-1"
                            >
                              <Text
                                style={{ color: tagColor }}
                                className="text-[10px] font-bold uppercase"
                              >
                                {isQuote ? "Quote" : isPaid ? "Paid" : "Unpaid"}
                              </Text>
                            </View>
                          </View>
                          <Ionicons
                            name="chevron-forward"
                            size={17}
                            color="#94A3B8"
                          />
                        </View>
                      </TouchableOpacity>
                      {idx < allDocs.length - 1 && (
                        <View
                          style={{
                            height: StyleSheet.hairlineWidth,
                            backgroundColor: "rgba(43, 61, 79, 0.08)",
                            marginLeft: 16,
                          }}
                        />
                      )}
                    </View>
                  );
                })}
              </IosGroupedSection>
            )
          ) : payments.length === 0 ? (
            <Text className="text-center text-[#5E6B7A] text-[13px] py-8">
              No recorded payments yet.
            </Text>
          ) : (
            <IosGroupedSection>
              {payments.map((p, idx) => (
                <View key={p.id}>
                  <View className="px-4 py-3.5 flex-row justify-between items-center">
                    <View className="flex-1 pr-2">
                      <Text className="text-[15px] font-bold text-[#248A3D]">
                        ₹{p.amount.toLocaleString("en-IN")} • {p.method}
                      </Text>
                      <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
                        {dayjs(p.paymentDate).format("DD MMM YYYY")}
                        {p.note ? ` • ${p.note}` : ""}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleDeletePayment(p.id)}
                      className="p-2 rounded-full bg-[#FFEBEA]"
                    >
                      <Ionicons
                        name="trash-outline"
                        size={17}
                        color="#FF3B30"
                      />
                    </TouchableOpacity>
                  </View>
                  {idx < payments.length - 1 && (
                    <View
                      style={{
                        height: StyleSheet.hairlineWidth,
                        backgroundColor: "rgba(43, 61, 79, 0.08)",
                        marginLeft: 16,
                      }}
                    />
                  )}
                </View>
              ))}
            </IosGroupedSection>
          )}
        </ScrollView>

        {/* Record Payment Modal */}
        <Modal visible={payModalOpen} animationType="slide" transparent>
          <View className="flex-1 bg-black/40 justify-end">
            <View className="bg-white rounded-t-3xl p-6 gap-3.5">
              <View className="flex-row justify-between items-center mb-1">
                <Text className="text-[19px] font-bold text-[#0F172A]">
                  Record Client Payment
                </Text>
                <TouchableOpacity
                  onPress={() => setPayModalOpen(false)}
                  className="h-8 w-8 rounded-full bg-[#F1F5F9] items-center justify-center"
                >
                  <Ionicons name="close" size={18} color="#2b3d4f" />
                </TouchableOpacity>
              </View>

              <TextInput
                className="bg-[#F1F5F9] rounded-2xl px-4 h-12 text-[16px] font-bold text-[#0F172A]"
                placeholder="Amount (₹)"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={payAmountText}
                onChangeText={setPayAmountText}
              />

              <View className="flex-row flex-wrap gap-2">
                {PAYMENT_METHODS.map((m) => {
                  const active = payMethod === m;
                  return (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setPayMethod(m)}
                      style={{
                        backgroundColor: active ? "#2b3d4f" : "#F1F5F9",
                      }}
                      className="px-3.5 py-2 rounded-full"
                    >
                      <Text
                        className={`text-[12px] font-semibold ${
                          active ? "text-white" : "text-[#0F172A]"
                        }`}
                      >
                        {m}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {unpaidInvoices.length > 0 && (
                <View>
                  <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1.5">
                    Link to Unpaid Invoice (optional)
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View className="flex-row gap-2">
                      {unpaidInvoices.map((inv) => {
                        const active = payInvoiceId === inv.id;
                        return (
                          <TouchableOpacity
                            key={inv.id}
                            onPress={() =>
                              setPayInvoiceId((prev) =>
                                prev === inv.id ? null : inv.id,
                              )
                            }
                            style={{
                              backgroundColor: active ? "#2b3d4f" : "#F1F5F9",
                            }}
                            className="px-3.5 py-2 rounded-full"
                          >
                            <Text
                              className={`text-[12px] font-semibold ${
                                active ? "text-white" : "text-[#0F172A]"
                              }`}
                            >
                              {inv.invoiceNo} (₹{inv.grandTotal})
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </ScrollView>
                </View>
              )}

              <TextInput
                className="bg-[#F1F5F9] rounded-2xl px-4 h-12 text-[14px] text-[#0F172A]"
                placeholder="Payment note (optional)"
                placeholderTextColor="#94A3B8"
                value={payNote}
                onChangeText={setPayNote}
              />

              <View className="mt-1">
                <IosPrimaryButton
                  title={savingPay ? "Saving..." : "Save Payment"}
                  loading={savingPay}
                  onPress={handleRecordPayment}
                  variant="primary"
                />
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}
