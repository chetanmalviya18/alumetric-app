import { DEFAULT_BUSINESS_SETTINGS } from "@/core/database";
import { getContainer } from "@/core/container";
import {
  AppError,
  BusinessSettings,
  calculateInvoiceTotals,
  calculateItem,
  Client,
  COLOR_OPTIONS,
  createDefaultItemSpec,
  formatItemTitle,
  getSubParticularOptions,
  InvoiceItem,
  InvoiceItemSpecification,
  PIPE_DETAIL_OPTIONS,
  STANDARD_PARTICULARS,
} from "@/core/domain";
import ClientPicker from "@/features/invoices/components/ClientPicker";
import {
  OptionSelectorGrid,
  StageClientStep,
  StageHardwareStep,
  StageMeasurementStep,
  StagePreviewStep,
  WizardStepHeader,
} from "@/features/invoices/components/wizard";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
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

type WizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface DraftItemState {
  spec: InvoiceItemSpecification;
  widthInches: string;
  heightInches: string;
  rate: string;
  quantity: string;
}

let draftCounter = 1;
const createDraftId = () => `draft-${Date.now()}-${draftCounter++}`;

const createEmptyDraft = (): DraftItemState => ({
  spec: createDefaultItemSpec(),
  widthInches: "",
  heightInches: "",
  rate: "",
  quantity: "1",
});

const STEP_META: Record<WizardStep, { title: string; subtitle: string }> = {
  1: {
    title: "Choose Client",
    subtitle: "Select customer and enter site / billing address",
  },
  2: {
    title: "Select Item Type",
    subtitle: "Choose window, door, partition, or ventilator",
  },
  3: {
    title: "Category / Profile",
    subtitle: "Pick profile series or shutter configuration",
  },
  4: {
    title: "Select Color / Finish",
    subtitle: "Choose powder-coat or anodized finish",
  },
  5: {
    title: "Pipe / Section Detail",
    subtitle: "Choose handle or aluminium section profile",
  },
  6: {
    title: "Hardware & Accessories",
    subtitle: "Configure bearing, lock, wool pile, screws, and gasket",
  },
  7: {
    title: "Measurement & Rate",
    subtitle: "Tag floor/room location and enter dimensions in inches",
  },
  8: {
    title: "Invoice Preview",
    subtitle: "Review items, apply deductions, and save invoice",
  },
};

const CreateInvoiceWizardScreen = () => {
  const router = useRouter();

  const [step, setStep] = useState<WizardStep>(1);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientAddress, setClientAddress] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);

  const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(
    DEFAULT_BUSINESS_SETTINGS,
  );
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<DraftItemState>(() => createEmptyDraft());

  const [discountText, setDiscountText] = useState("0");
  const [advancePaymentText, setAdvancePaymentText] = useState("0");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getContainer()
      .settingsService.getSettings()
      .then((settings) => {
        if (active) {
          setBusinessSettings(settings);
        }
      })
      .catch((error) => {
        console.error("Failed to load settings for invoice preview:", error);
      });

    return () => {
      active = false;
    };
  }, []);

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

  const categoryOptions = useMemo(
    () => getSubParticularOptions(draft.spec.itemType),
    [draft.spec.itemType],
  );

  const totals = useMemo(
    () =>
      calculateInvoiceTotals(
        items,
        parseFloat(discountText) || 0,
        parseFloat(advancePaymentText) || 0,
      ),
    [items, discountText, advancePaymentText],
  );

  const updateSpec = (patch: Partial<InvoiceItemSpecification>) => {
    setDraft((prev) => ({
      ...prev,
      spec: { ...prev.spec, ...patch },
    }));
  };

  const handleSelectItemType = (itemType: string) => {
    setDraft((prev) => {
      const nextSubOptions = getSubParticularOptions(itemType);
      const keepCategory = nextSubOptions.some(
        (opt) => opt.toLowerCase() === prev.spec.category.trim().toLowerCase(),
      );
      return {
        ...prev,
        spec: {
          ...prev.spec,
          itemType,
          category: keepCategory ? prev.spec.category : "",
        },
      };
    });
  };

  const handleBack = () => {
    if (step === 1) {
      if (items.length > 0) {
        Alert.alert(
          "Discard Draft?",
          "You have configured items in this invoice. Discard and go back?",
          [
            { text: "Keep Editing", style: "cancel" },
            {
              text: "Discard",
              style: "destructive",
              onPress: () => router.back(),
            },
          ],
        );
      } else {
        router.back();
      }
      return;
    }

    setStep((prev) => (prev - 1) as WizardStep);
  };

  const handleNext = () => {
    if (step === 1) {
      if (!selectedClient) {
        Alert.alert("Missing Info", "Please select a client.");
        return;
      }
      if (!clientAddress.trim()) {
        Alert.alert("Missing Info", "Please enter a site or billing address.");
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      if (!draft.spec.itemType.trim()) {
        Alert.alert("Missing Info", "Please select or enter an item type.");
        return;
      }
      setStep(3);
      return;
    }

    if (step === 3) {
      if (categoryOptions.length > 0 && !draft.spec.category.trim()) {
        Alert.alert(
          "Missing Info",
          "Please select a profile category or enter a custom one.",
        );
        return;
      }
      setStep(4);
      return;
    }

    if (step === 4) {
      if (!draft.spec.color.trim()) {
        Alert.alert("Missing Info", "Please select or enter a color finish.");
        return;
      }
      setStep(5);
      return;
    }

    if (step === 5) {
      if (!draft.spec.pipeDetail.trim()) {
        Alert.alert(
          "Missing Info",
          "Please select or enter a pipe / section detail.",
        );
        return;
      }
      setStep(6);
      return;
    }

    if (step === 6) {
      setStep(7);
    }
  };

  const commitDraftItem = (destination: "addAnother" | "preview") => {
    const w = parseFloat(draft.widthInches);
    const h = parseFloat(draft.heightInches);
    const r = parseFloat(draft.rate);
    const q = parseFloat(draft.quantity);

    if (!Number.isFinite(w) || w <= 0) {
      Alert.alert("Invalid Dimension", "Width (inch) must be greater than 0.");
      return;
    }
    if (!Number.isFinite(h) || h <= 0) {
      Alert.alert("Invalid Dimension", "Height (inch) must be greater than 0.");
      return;
    }
    if (!Number.isFinite(r) || r <= 0) {
      Alert.alert("Invalid Rate", "Billing rate must be greater than 0.");
      return;
    }
    if (!Number.isFinite(q) || q <= 0) {
      Alert.alert("Invalid Quantity", "Quantity must be greater than 0.");
      return;
    }

    const title = formatItemTitle(draft.spec.itemType, draft.spec.category);
    if (!title) {
      Alert.alert("Missing Info", "Item type is required.");
      return;
    }

    const calculated = calculateItem({
      name: title,
      length: w,
      width: h,
      rate: r,
      quantity: q,
      spec: draft.spec,
    });

    const newItem: InvoiceItem = {
      ...calculated,
      id:
        editingIndex !== null && items[editingIndex]
          ? items[editingIndex].id
          : createDraftId(),
      invoiceId: "draft",
    };

    setItems((prev) => {
      if (editingIndex !== null && prev[editingIndex]) {
        const copy = [...prev];
        copy[editingIndex] = newItem;
        return copy;
      }
      return [...prev, newItem];
    });

    setEditingIndex(null);
    setDraft(createEmptyDraft());
    setStep(destination === "addAnother" ? 2 : 8);
  };

  const handleEditItem = (index: number) => {
    const target = items[index];
    if (!target) return;

    setEditingIndex(index);
    setDraft({
      spec: target.spec
        ? {
            ...target.spec,
            hardware: { ...target.spec.hardware },
          }
        : {
            ...createDefaultItemSpec(),
            itemType: target.name,
          },
      widthInches: String(target.length),
      heightInches: String(target.width),
      rate: String(target.rate),
      quantity: String(target.quantity),
    });
    setStep(2);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddAnotherFromPreview = () => {
    setEditingIndex(null);
    setDraft(createEmptyDraft());
    setStep(2);
  };

  const handleGenerateInvoice = async () => {
    if (!selectedClient) {
      Alert.alert("Missing Info", "Please select a client.");
      setStep(1);
      return;
    }
    if (items.length === 0) {
      Alert.alert("Missing Info", "Please add at least one item.");
      setStep(2);
      return;
    }

    setSaving(true);
    try {
      const created = await getContainer().invoiceService.create({
        clientId: selectedClient.id,
        clientAddress,
        items: items.map((item) => ({
          name: item.name,
          length: item.length,
          width: item.width,
          rate: item.rate,
          quantity: item.quantity,
          spec: item.spec,
        })),
        discount: parseFloat(discountText) || 0,
        advancePayment: parseFloat(advancePaymentText) || 0,
      });

      setSelectedClient(null);
      setClientAddress("");
      setItems([]);
      setEditingIndex(null);
      setDraft(createEmptyDraft());
      setDiscountText("0");
      setAdvancePaymentText("0");
      setStep(1);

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

  const stepInfo = STEP_META[step];
  const showContinueFooter = step >= 1 && step <= 6;

  return (
    <SafeAreaView className="flex-1 bg-[#F2F2F2]" edges={["top"]}>
      <WizardStepHeader
        currentStep={step}
        title={stepInfo.title}
        subtitle={stepInfo.subtitle}
        itemCount={items.length}
        onBack={handleBack}
        onJumpToPreview={() => setStep(8)}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 p-4"
          contentContainerStyle={{
            paddingBottom: showContinueFooter ? 120 : 48,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 && (
            <StageClientStep
              selectedClient={selectedClient}
              clientAddress={clientAddress}
              onOpenClientPicker={loadClients}
              onCreateNewClient={() => router.push("/client/create")}
              onChangeAddress={setClientAddress}
            />
          )}

          {step === 2 && (
            <OptionSelectorGrid
              key="step-2-item-type"
              label="Item Type"
              options={STANDARD_PARTICULARS}
              selectedValue={draft.spec.itemType}
              onChange={handleSelectItemType}
              iconName="window"
              customPlaceholder="e.g. Balcony Railing / Glass Canopy"
            />
          )}

          {step === 3 && (
            <OptionSelectorGrid
              key={`step-3-category-${draft.spec.itemType}`}
              label={
                draft.spec.itemType
                  ? `${draft.spec.itemType} Category`
                  : "Profile Category"
              }
              options={categoryOptions}
              selectedValue={draft.spec.category}
              onChange={(category) => updateSpec({ category })}
              iconName="tune"
              customPlaceholder="e.g. Heavy Duty 3-Track Custom"
            />
          )}

          {step === 4 && (
            <OptionSelectorGrid
              key="step-4-color"
              label="Color / Finish"
              options={COLOR_OPTIONS}
              selectedValue={draft.spec.color}
              onChange={(color) => updateSpec({ color })}
              columns={2}
              iconName="palette"
              customPlaceholder="e.g. Matte Charcoal / Golden Oak"
            />
          )}

          {step === 5 && (
            <OptionSelectorGrid
              key="step-5-pipe"
              label="Pipe / Section Detail"
              options={PIPE_DETAIL_OPTIONS}
              selectedValue={draft.spec.pipeDetail}
              onChange={(pipeDetail) => updateSpec({ pipeDetail })}
              iconName="straighten"
              customPlaceholder="e.g. 45mm Heavy Handle Pipe"
            />
          )}

          {step === 6 && (
            <StageHardwareStep
              hardware={draft.spec.hardware}
              onChange={(hardware) => updateSpec({ hardware })}
            />
          )}

          {step === 7 && (
            <StageMeasurementStep
              floorLocation={draft.spec.floorLocation}
              roomLocation={draft.spec.roomLocation}
              widthInches={draft.widthInches}
              heightInches={draft.heightInches}
              rate={draft.rate}
              quantity={draft.quantity}
              isEditingItem={editingIndex !== null}
              onChangeFloor={(floorLocation) => updateSpec({ floorLocation })}
              onChangeRoom={(roomLocation) => updateSpec({ roomLocation })}
              onChangeWidth={(widthInches) =>
                setDraft((prev) => ({ ...prev, widthInches }))
              }
              onChangeHeight={(heightInches) =>
                setDraft((prev) => ({ ...prev, heightInches }))
              }
              onChangeRate={(rate) => setDraft((prev) => ({ ...prev, rate }))}
              onChangeQuantity={(quantity) =>
                setDraft((prev) => ({ ...prev, quantity }))
              }
              onSaveAndAddAnother={() => commitDraftItem("addAnother")}
              onSaveAndPreview={() => commitDraftItem("preview")}
            />
          )}

          {step === 8 && selectedClient && (
            <StagePreviewStep
              client={selectedClient}
              clientAddress={clientAddress}
              businessSettings={businessSettings}
              items={items}
              subtotal={totals.subtotal}
              discountText={discountText}
              advancePaymentText={advancePaymentText}
              grandTotal={totals.grandTotal}
              saving={saving}
              onChangeDiscount={setDiscountText}
              onChangeAdvancePayment={setAdvancePaymentText}
              onEditItem={handleEditItem}
              onRemoveItem={handleRemoveItem}
              onAddAnotherItem={handleAddAnotherFromPreview}
              onGenerateInvoice={handleGenerateInvoice}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {showContinueFooter && (
        <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 pb-6 shadow-2xl">
          <TouchableOpacity
            onPress={handleNext}
            activeOpacity={0.85}
            className="w-full bg-primary h-14 rounded-xl flex-row items-center justify-center gap-2 shadow-lg shadow-primary/30"
          >
            <Text className="text-white font-bold text-base">Continue</Text>
            <MaterialIcons name="arrow-forward" size={20} color="white" />
          </TouchableOpacity>
        </View>
      )}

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

export default CreateInvoiceWizardScreen;
