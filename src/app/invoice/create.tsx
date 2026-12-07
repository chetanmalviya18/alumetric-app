import { FormTextArea } from "@/core/components/FormTextArea";
import ScreenHeader from "@/core/components/ScreenHeader";
import { getContainer } from "@/core/container";
import {
  AppError,
  calculateInvoiceTotals,
  Client,
} from "@/core/domain";
import ClientPicker from "@/features/invoices/components/ClientPicker";
import InvoiceItemCard, {
  InvoiceItemData,
} from "@/features/invoices/components/InvoiceItemCard";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

let itemRowCounter = 1;
const createEmptyItem = (): InvoiceItemData => ({
  id: `item-${Date.now()}-${itemRowCounter++}`,
  name: "",
  length: "",
  width: "",
  quantity: "1",
  rate: "",
});

const CreateInvoiceScreen = () => {
  const router = useRouter();

  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [items, setItems] = useState<InvoiceItemData[]>(() => [
    createEmptyItem(),
  ]);
  const [clients, setClients] = useState<Client[]>([]);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clientAddress, setClientAddress] = useState("");

  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [discount, setDiscount] = useState("0");
  const [advancePayment, setAdvancePayment] = useState("0");

  const loadClients = async () => {
    setLoadingClients(true);
    setPickerVisible(true);
    try {
      const list = await getContainer().clientService.getAll();
      setClients(list);
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "Failed to load clients.");
    } finally {
      setLoadingClients(false);
    }
  };

  const addItem = () => {
    setItems((prev) => [...prev, createEmptyItem()]);
  };

  const updateItem = (
    id: string,
    field: keyof InvoiceItemData,
    value: string,
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      if (prev.length === 1) return prev;
      return prev.filter((item) => item.id !== id);
    });
  };

  const summary = useMemo(() => {
    const numericItems = items.map((item) => ({
      name: item.name,
      length: parseFloat(item.length) || 0,
      width: parseFloat(item.width) || 0,
      rate: parseFloat(item.rate) || 0,
      quantity: parseFloat(item.quantity) || 0,
    }));

    return calculateInvoiceTotals(
      numericItems,
      parseFloat(discount) || 0,
      parseFloat(advancePayment) || 0,
    );
  }, [items, discount, advancePayment]);

  const handleGenerate = () => {
    if (!selectedClient) {
      return Alert.alert("Missing Info", "Please select a client.");
    }
    if (!clientAddress.trim()) {
      return Alert.alert(
        "Missing Info",
        "Please enter a site or billing address.",
      );
    }
    if (items.some((i) => i.name.trim() === "")) {
      return Alert.alert("Missing Info", "Please enter a particular for all items.");
    }
    if (summary.subtotal <= 0) {
      return Alert.alert("Missing Info", "Invoice amount must be greater than zero.");
    }
    setShowGenerateModal(true);
  };

  const handleConfirmGenerate = async () => {
    if (!selectedClient) return;
    setSaving(true);
    try {
      const apiItems = items.map((item) => ({
        name: item.name,
        length: parseFloat(item.length) || 0,
        width: parseFloat(item.width) || 0,
        quantity: parseFloat(item.quantity) || 0,
        rate: parseFloat(item.rate) || 0,
      }));

      const created = await getContainer().invoiceService.create({
        clientId: selectedClient.id,
        clientAddress,
        items: apiItems,
        discount: parseFloat(discount) || 0,
        advancePayment: parseFloat(advancePayment) || 0,
      });

      setSelectedClient(null);
      setClientAddress("");
      setItems([createEmptyItem()]);
      setDiscount("0");
      setAdvancePayment("0");
      setShowGenerateModal(false);

      Alert.alert(
        "Success",
        `Invoice ${created.invoiceNo} generated successfully!`,
        [
          {
            text: "View History",
            style: "cancel",
            onPress: () => router.push("/(tabs)/invoices"),
          },
          {
            text: "View Invoice",
            onPress: () => router.replace(`/invoice/${created.id}`),
          },
        ],
      );
    } catch (error) {
      const message =
        error instanceof AppError
          ? error.message
          : "Failed to save invoice locally.";
      Alert.alert("Validation Error", message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#F2F2F2]" edges={["top"]}>
      {/* Headers */}
      <ScreenHeader title="New Invoice" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 150 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* --- Client Selector --- */}
          <View className="p-4">
            <Text className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
              Select Client
            </Text>
            <TouchableOpacity
              onPress={loadClients}
              className="bg-white border border-slate-300 rounded-xl h-14 flex-row items-center justify-between px-4"
            >
              <Text
                className={`text-base font-semibold ${selectedClient ? "text-primary" : "text-slate-400"}`}
              >
                {selectedClient
                  ? selectedClient.fullName
                  : "Choose a client..."}
              </Text>
              <MaterialIcons name="expand-more" size={24} color="#94a3b8" />
            </TouchableOpacity>

            <FormTextArea
              label="Site or Billing Address"
              placeholder="Enter full address details..."
              value={clientAddress}
              onChangeText={(t: string) => setClientAddress(t)}
            />
          </View>

          {/* --- Item List --- */}
          <View className="px-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-extrabold text-slate-900">
                Item Details
              </Text>
              <Text className="text-xs font-bold text-primary/60">
                Auto-Numbered
              </Text>
            </View>

            {items.map((item, index) => (
              <InvoiceItemCard
                key={item.id}
                index={index}
                item={item}
                onUpdate={updateItem}
                onRemove={removeItem}
              />
            ))}

            {/* Add Item Button */}
            <TouchableOpacity
              onPress={addItem}
              className="h-14 border-2 border-dashed border-slate-300 rounded-xl flex-row items-center justify-center gap-2 mt-2 active:bg-slate-100"
            >
              <MaterialIcons
                name="add-circle-outline"
                size={24}
                color="#64748b"
              />
              <Text className="font-bold text-slate-500">Add Line Item</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* --- Footer Summary --- */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-6 pb-8 shadow-2xl">
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex justify-center items-center">
            <Text className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Total Sqft
            </Text>
            <Text className="text-3xl font-black text-slate-900">
              {summary.totalSqftSum.toFixed(2)}
            </Text>
          </View>

          <View className="flex justify-center items-center">
            <Text className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Total Amount
            </Text>
            <Text className="text-3xl font-black text-slate-900">
              ₹ {summary.subtotal.toFixed(2)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleGenerate}
          disabled={saving}
          className="w-full bg-primary h-14 rounded-xl flex-row items-center justify-center gap-3 shadow-lg shadow-primary/30"
        >
          <Text className="text-white font-bold text-lg">Generate Invoice</Text>
          <MaterialIcons name="receipt-long" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* --- Modal --- */}
      <ClientPicker
        visible={pickerVisible}
        onClose={() => setPickerVisible(false)}
        onSelect={setSelectedClient}
        clients={clients}
        loading={loadingClients}
      />

      {/* --- Discount/Advance Payment Modal --- */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={showGenerateModal}
        onRequestClose={() => setShowGenerateModal(false)}
      >
        <View className="flex-1 justify-center items-center bg-black/50 p-4">
          <View className="bg-white rounded-xl p-6 w-full max-w-md">
            <Text className="text-xl font-bold text-primary mb-2 text-center">
              Finalize Invoice
            </Text>
            <Text className="text-xs text-slate-500 text-center mb-6">
              Subtotal: ₹{summary.subtotal.toLocaleString("en-IN")} • Net Payable: ₹
              {Math.max(0, summary.grandTotal).toLocaleString("en-IN")}
            </Text>

            <View className="mb-4">
              <Text className="text-sm font-bold text-slate-700 mb-2">
                Discount (₹)
              </Text>
              <TextInput
                className="bg-slate-50 rounded-lg px-3 h-12 text-lg font-bold text-primary border border-slate-200"
                placeholder="0.00"
                keyboardType="numeric"
                value={discount}
                onChangeText={(text: string) => setDiscount(text)}
              />
            </View>

            <View className="mb-6">
              <Text className="text-sm font-bold text-slate-700 mb-2">
                Advance Payment (₹)
              </Text>
              <TextInput
                className="bg-slate-50 rounded-lg px-3 h-12 text-lg font-bold text-primary border border-slate-200"
                placeholder="0.00"
                keyboardType="numeric"
                value={advancePayment}
                onChangeText={(text: string) => setAdvancePayment(text)}
              />
            </View>

            <View className="flex-row justify-between gap-3">
              <TouchableOpacity
                onPress={() => setShowGenerateModal(false)}
                className="flex-1 h-12 rounded-xl border border-slate-300 items-center justify-center"
                disabled={saving}
              >
                <Text className="text-slate-700 font-bold text-base">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleConfirmGenerate}
                className="flex-1 bg-primary h-12 rounded-xl flex-row items-center justify-center gap-2 shadow-lg shadow-primary/30"
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <>
                    <Text className="text-white font-bold text-base">
                      Generate
                    </Text>
                    <MaterialIcons
                      name="receipt-long"
                      size={20}
                      color="white"
                    />
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default CreateInvoiceScreen;
