import ClientPicker from "@/components/invoices/ClientPicker";
import InvoiceItemCard from "@/components/invoices/InvoiceItemCard";
import { FormTextArea } from "@/components/ui/FormTextArea";
import ScreenHeader from "@/components/ui/ScreenHeader";
import ClientService from "@/services/client.service";
import InvoiceService from "@/services/invoice.service";
import { GetAllClients, InvoiceItem } from "@/types";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text, // Added Modal import
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Create = () => {
  const router = useRouter();

  const [selectedClient, setSelectedClient] = useState<GetAllClients | null>(
    null,
  );
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: "", name: "", length: "", width: "", quantity: "1", rate: "" },
  ]);
  const [clients, setClients] = useState<GetAllClients[]>([]);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);
  const [saving, setSaving] = useState(false);
  const [clientAddress, setClientAddress] = useState("");

  // New state for discount and advance payment modal
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [discount, setDiscount] = useState("0");
  const [advancePayment, setAdvancePayment] = useState("0");

  const loadClients = async () => {
    setLoadingClients(true);
    setPickerVisible(true);
    try {
      const res = await ClientService.getAll();
      setClients(Array.isArray(res) ? res : res.data || []);
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Failed to load clients");
    } finally {
      setLoadingClients(false);
    }
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        name: "",
        length: "",
        width: "",
        quantity: "1",
        rate: "",
      },
    ]);
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: string) => {
    setItems(
      items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  };

  const removeItem = (id: string) => {
    if (items.length === 1) return;
    setItems(items.filter((item) => item.id !== id));
  };

  const subtotalAmount = items.reduce((sum, item) => {
    const l = parseFloat(item.length) || 0;
    const w = parseFloat(item.width) || 0;
    const r = parseFloat(item.rate) || 0;
    const q = parseFloat(item.quantity) || 0;
    return sum + l * w * r * q;
  }, 0);

  const totalSqft = items.reduce((sum, item) => {
    const l = parseFloat(item.length) || 0;
    const w = parseFloat(item.width) || 0;
    return sum + l * w;
  }, 0);

  const handleGenerate = () => {
    if (!selectedClient) {
      return Alert.alert("Missing Info", "Please select a client.");
    }
    if (subtotalAmount === 0) {
      return Alert.alert("Missing Info", "Invoice amount cannot be zero.");
    }
    if (items.some((i) => i.name.trim() === "")) {
      return Alert.alert("Error", "Please enter a particular for all items.");
    }
    // Open the modal for discount and advance payment
    setShowGenerateModal(true);
  };

  const handleConfirmGenerate = async () => {
    setSaving(true);
    try {
      const apiItems = items.map((item) => ({
        name: item.name,
        length: parseFloat(item.length) || 0,
        width: parseFloat(item.width) || 0,
        quantity: parseFloat(item.quantity) || 0,
        rate: parseFloat(item.rate) || 0,
      }));

      const parsedDiscount = parseFloat(discount) || 0;
      const parsedAdvancePayment = parseFloat(advancePayment) || 0;

      // grandTotal is no longer sent from the frontend, as the server will calculate it.
      // The discount and advancePayment are still sent for server-side calculation.
      await InvoiceService.create({
        // Assuming InvoiceService.create can take these new fields
        clientId: selectedClient!.id,
        clientAddress: clientAddress,
        items: apiItems,
        discount: parsedDiscount, // Pass discount
        advance_payment: parsedAdvancePayment, // Pass advance payment
      });

      // router.push(`/invoice/${id}`);

      Alert.alert("Success", "Invoice generated successfully!", [
        {
          text: "View History",
          onPress: () => router.push("/(tabs)/invoices"),
        },
      ]);
      // Reset fields after successful generation
      setSelectedClient(null);
      setClientAddress("");
      setItems([
        { id: "", name: "", length: "", width: "", quantity: "1", rate: "" },
      ]);
      setDiscount("0");
      setAdvancePayment("0");
      setShowGenerateModal(false);
    } catch (e) {
      console.error("Error generating invoice:", e);
      Alert.alert("Error", "Failed to save invoice.");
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
                  ? selectedClient.full_name
                  : "Choose a client..."}
              </Text>
              <MaterialIcons name="expand-more" size={24} color="#94a3b8" />
            </TouchableOpacity>

            <FormTextArea
              label="Site or Billing Address"
              placeholder="Enter full address details..."
              value={clientAddress}
              onChangeText={(t) => setClientAddress(t)}
            />
          </View>

          {/* --- Item List --- */}
          <View className="px-4">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-extrabold text-slate-900">
                Item Details
              </Text>
              <Text className="text-xs font-bold text-primary/60">
                #{new Date().getFullYear()}-001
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
              {totalSqft.toFixed(2)}
            </Text>
          </View>

          <View className="flex justify-center items-center">
            <Text className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Total Amount
            </Text>
            <Text className="text-3xl font-black text-slate-900">
              ₹ {subtotalAmount.toFixed(2)}
            </Text>
          </View>

          {/* <View className="bg-green-50 px-2 py-1 rounded">
            <Text className="text-[10px] font-bold text-green-700 uppercase">
              Incl. Taxes
            </Text>
          </View> */}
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
            <Text className="text-xl font-bold text-primary mb-6 text-center">
              Finalize Invoice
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
                onChangeText={(text) => setDiscount(text)}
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
                onChangeText={(text) => setAdvancePayment(text)}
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

export default Create;
