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
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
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

  const grandTotal = items.reduce((sum, item) => {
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

  const handleGenerate = async () => {
    if (!selectedClient)
      return Alert.alert("Missing Info", "Please select a client.");
    if (grandTotal === 0)
      return Alert.alert("Missing Info", "Invoice amount cannot be zero.");

    setSaving(true);

    if (items.map((i) => i.name).includes("")) {
      Alert.alert("Error", "Enter Particular");
    }

    try {
      const apiItems = items.map((item) => ({
        name: item.name,
        length: parseFloat(item.length),
        width: parseFloat(item.width),
        quantity: parseFloat(item.quantity),
        rate: parseFloat(item.rate),
      }));

      await InvoiceService.create({
        clientId: selectedClient.id,
        clientAddress: clientAddress,
        items: apiItems,
      });

      // router.push(`/invoice/${id}`);

      Alert.alert("Success", "Invoice generated successfully!", [
        {
          text: "View History",
          onPress: () => router.push("/(tabs)/invoices"),
        },
      ]);
    } catch (e) {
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
              ₹ {grandTotal.toFixed(2)}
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
    </SafeAreaView>
  );
};

export default Create;
