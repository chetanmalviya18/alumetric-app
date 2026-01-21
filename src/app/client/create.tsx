import { FormInput } from "@/components/ui/FormInput";
import { FormTextArea } from "@/components/ui/FormTextArea";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import ScreenHeader from "@/components/ui/ScreenHeader";
import ClientService from "@/services/client.service";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CreateClientScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    // gstin: "",
  });

  // Validation Logic
  const validate = () => {
    if (!form.name.trim()) {
      Alert.alert("Missing Information", "Please enter a client name.");
      return false;
    }
    // Basic phone check (optional)
    if (form.phone.length > 0 && form.phone.length < 10) {
      Alert.alert(
        "Invalid Phone",
        "Please enter a valid 10-digit phone number.",
      );
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      // API Call
      await ClientService.create({
        fullName: form.name,
        phoneNo: form.phone ? "+91 " + form.phone : "",
        address: form.address,
        // gstin: form.gstin,
      });

      // Success Alert
      Alert.alert("Success", "Client added successfully!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error(error);
      Alert.alert(
        "Error",
        "Failed to create client. Please check your connection.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScreenHeader title="Add Client" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-6 pt-6"
          contentContainerStyle={{ paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Identity Section */}
          <Text className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
            Client Identity
          </Text>

          <FormInput
            label="Client Name"
            placeholder="e.g. Rajesh Kumar"
            value={form.name}
            onChangeText={(t) => setForm({ ...form, name: t })}
          />

          <FormInput
            label="Phone Number"
            placeholder="00000 00000"
            keyboardType="number-pad"
            maxLength={10}
            prefix="+91"
            value={form.phone}
            onChangeText={(t) => setForm({ ...form, phone: t })}
          />

          <View className="h-px bg-slate-100 my-6" />

          {/* Legal Section */}
          <Text className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
            Location & Legal
          </Text>

          <FormTextArea
            label="Site or Billing Address"
            placeholder="Enter full address details..."
            value={form.address}
            onChangeText={(t) => setForm({ ...form, address: t })}
          />

          {/* <FormInput
            label="GSTIN"
            placeholder="22AAAAA0000A1Z5"
            isOptional
            autoCapitalize="characters"
            maxLength={15}
            value={form.gstin}
            onChangeText={(t) => setForm({ ...form, gstin: t.toUpperCase() })}
          /> */}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer Button */}
      <View className="p-6 border-t border-slate-50 bg-white shadow-lg shadow-slate-100">
        <PrimaryButton
          title="Save Client"
          icon="person-add"
          onPress={handleSave}
          isLoading={loading}
        />
      </View>
    </SafeAreaView>
  );
}
