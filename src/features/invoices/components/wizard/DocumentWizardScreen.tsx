import { IosPrimaryButton } from "@/core/components/ios";
import { getContainer } from "@/core/container";
import { DEFAULT_BUSINESS_SETTINGS } from "@/core/database";
import {
  AppError,
  BusinessSettings,
  calculateAreaSqftFromInches,
  calculateDocumentTotals,
  calculateItem,
  Client,
  COLOR_OPTIONS,
  createDefaultItemSpec,
  DimensionUnit,
  DocumentType,
  formatDimensionForInput,
  formatItemTitle,
  getCategoryVisualOptions,
  getFinishVisualOptions,
  getGlassTypeVisualOptions,
  getItemTypeVisualOptions,
  getPipeDetailVisualOptions,
  getSubParticularOptions,
  InvoiceItem,
  InvoiceItemSpecification,
  ItemHardwareSpec,
  parseDimensionToInches,
  resolveDefaultRateForSelection,
  resolveTypologyFromItemName,
  round2,
  sanitizeNonNegativeMoney,
  ShopCatalogItem,
} from "@/core/domain";
import { IOS_AMBIENT_GRADIENT, IOS_GLASS_DOCK } from "@/core/theme/colors";
import ClientPicker from "@/features/invoices/components/ClientPicker";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from "react-native";
import Animated, { FadeInRight } from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { OptionSelectorGrid } from "./OptionSelectorGrid";
import { StageClientStep } from "./StageClientStep";
import { StageDetailsStep } from "./StageDetailsStep";
import { StageHardwareStep } from "./StageHardwareStep";
import { StageMeasurementStep } from "./StageMeasurementStep";
import { StagePreviewStep } from "./StagePreviewStep";
import { WizardOptionSvg } from "./WizardOptionSvg";
import { WizardStepHeader } from "./WizardStepHeader";

type WizardStep = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

interface DraftItemState {
  spec: InvoiceItemSpecification;
  widthInches: string;
  heightInches: string;
  rate: string;
  quantity: string;
}

export interface DocumentWizardScreenProps {
  defaultDocType: DocumentType;
  lockDocType?: boolean;
}

let draftCounter = 1;
const createDraftId = () => `draft-${Date.now()}-${draftCounter++}`;

const createEmptyDraft = (
  defaultHardware?: Partial<ItemHardwareSpec>,
): DraftItemState => ({
  spec: createDefaultItemSpec(defaultHardware),
  widthInches: "",
  heightInches: "",
  rate: "",
  quantity: "1",
});

const getStepMeta = (
  step: WizardStep,
  docType: DocumentType,
): { title: string; subtitle: string } => {
  const isQuote = docType === "QUOTE";
  switch (step) {
    case 1:
      return {
        title: "Select Customer",
        subtitle: isQuote
          ? "Pick a customer for this quotation and site address"
          : "Pick a customer and write the site address",
      };
    case 2:
      return {
        title: "What Are You Making?",
        subtitle: "Choose window, door, partition, or ventilator",
      };
    case 3:
      return {
        title: "Series & Style",
        subtitle: "Pick section series (18mm / 27mm Domal / Track)",
      };
    case 4:
      return {
        title: "Color & Finish",
        subtitle: "Pick powder-coat, anodized, or wood finish",
      };
    case 5:
      return {
        title: "Glass, Grill & Pipe",
        subtitle: "Pick glass type, safety grill, and pipe size",
      };
    case 6:
      return {
        title: "Hardware & Seals",
        subtitle: "Pick roller, lock, rubber gasket, wool pile, and screws",
      };
    case 7:
      return {
        title: "Size & Rate",
        subtitle: "Pick floor/room and enter size in inch, feet, or mm",
      };
    case 8:
      return isQuote
        ? {
            title: "Quotation Preview",
            subtitle: "Check items, deductions, and save quote",
          }
        : {
            title: "Invoice Preview",
            subtitle: "Check items, deductions, and save invoice",
          };
  }
};

export const DocumentWizardScreen = ({
  defaultDocType,
  lockDocType = true,
}: DocumentWizardScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    prefillName?: string;
    prefillTypology?: string;
    prefillWidth?: string;
    prefillHeight?: string;
    prefillQty?: string;
    prefillRate?: string;
    prefillColor?: string;
    prefillSqft?: string;
    initialDocType?: DocumentType;
  }>();

  const [step, setStep] = useState<WizardStep>(1);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [clientAddress, setClientAddress] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [loadingClients, setLoadingClients] = useState(false);

  const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(
    DEFAULT_BUSINESS_SETTINGS,
  );
  const [measurementUnit, setMeasurementUnit] =
    useState<DimensionUnit>("inch");
  const [catalogItems, setCatalogItems] = useState<ShopCatalogItem[]>([]);
  const [items, setItems] = useState<InvoiceItem[]>(() => {
    const w = parseFloat(params.prefillWidth ?? "");
    const h = parseFloat(params.prefillHeight ?? "");
    const r = parseFloat(params.prefillRate ?? "");
    const q = parseFloat(params.prefillQty ?? "1");
    const prefillSqft = parseFloat(params.prefillSqft ?? "");
    if (params.prefillName && w > 0 && h > 0 && r > 0 && q > 0) {
      const spec = createDefaultItemSpec();
      spec.itemType = params.prefillName;
      spec.color = params.prefillColor || COLOR_OPTIONS[0];
      spec.typologySlug = params.prefillTypology;
      const billableSqft =
        Number.isFinite(prefillSqft) && prefillSqft > 0
          ? round2(prefillSqft)
          : calculateAreaSqftFromInches(w, h).billableSqft;
      const calc = calculateItem({
        name: params.prefillName,
        length: w,
        width: h,
        rate: r,
        quantity: q,
        billableSqft,
        spec,
      });
      return [{ ...calc, id: createDraftId(), invoiceId: "draft" }];
    }
    return [];
  });
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<DraftItemState>(() => createEmptyDraft());

  const [docType, setDocType] = useState<DocumentType>(() => {
    if (params.initialDocType === "QUOTE") return "QUOTE";
    if (params.initialDocType === "INVOICE") return "INVOICE";
    return defaultDocType;
  });
  const [termsText, setTermsText] = useState("");
  const [discountText, setDiscountText] = useState("0");
  const [advancePaymentText, setAdvancePaymentText] = useState("0");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const container = getContainer();
    Promise.all([
      container.settingsService.getSettings(),
      container.catalogService.getAll(),
    ])
      .then(([settings, catalog]) => {
        if (!active) return;
        setBusinessSettings(settings);
        if (settings.dimensionUnit) setMeasurementUnit(settings.dimensionUnit);
        if (settings.defaultTerms) setTermsText(settings.defaultTerms);
        if (settings.customPresets?.defaultHardware) {
          setDraft((prev) =>
            prev.spec.itemType
              ? prev
              : {
                  ...prev,
                  spec: createDefaultItemSpec(
                    settings.customPresets?.defaultHardware,
                  ),
                },
          );
        }
        setCatalogItems(catalog);
      })
      .catch((error) => {
        console.error("Failed to load settings for document preview:", error);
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

  const customCategoryNames = useMemo(
    () =>
      catalogItems
        .filter(
          (item) =>
            item.kind === "CATEGORY" &&
            (!item.parentSlug ||
              item.parentSlug.toLowerCase() ===
                draft.spec.itemType.trim().toLowerCase()),
        )
        .map((item) => item.name),
    [catalogItems, draft.spec.itemType],
  );

  const categoryVisualOptions = useMemo(
    () => getCategoryVisualOptions(draft.spec.itemType, customCategoryNames),
    [draft.spec.itemType, customCategoryNames],
  );

  const itemTypeVisualOptions = useMemo(
    () => getItemTypeVisualOptions(businessSettings.customPresets?.itemTypes ?? []),
    [businessSettings.customPresets?.itemTypes],
  );

  const finishVisualOptions = useMemo(
    () =>
      getFinishVisualOptions([
        ...(businessSettings.customPresets?.colors ?? []),
        ...catalogItems
          .filter((item) => item.kind === "COLOR")
          .map((item) => item.name),
      ]),
    [businessSettings.customPresets?.colors, catalogItems],
  );

  const glassTypeVisualOptions = useMemo(
    () =>
      getGlassTypeVisualOptions(
        businessSettings.customPresets?.glassTypes ?? [],
      ),
    [businessSettings.customPresets?.glassTypes],
  );

  const pipeDetailVisualOptions = useMemo(
    () =>
      getPipeDetailVisualOptions(
        businessSettings.customPresets?.pipeDetails ?? [],
      ),
    [businessSettings.customPresets?.pipeDetails],
  );

  const totals = useMemo(
    () =>
      calculateDocumentTotals(
        items.map((item) => ({
          ...item,
          billableSqft: item.totalSqft,
        })),
        {
          discount: sanitizeNonNegativeMoney(parseFloat(discountText)),
          advancePayment: sanitizeNonNegativeMoney(parseFloat(advancePaymentText)),
          extraCharges: [],
          gstMode: "NONE",
          gstRate: 0,
        },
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
      const matchedVisual = itemTypeVisualOptions.find(
        (opt) => opt.value.toLowerCase() === itemType.trim().toLowerCase(),
      );
      const nextTypologySlug =
        matchedVisual?.typologySlug ??
        resolveTypologyFromItemName(itemType).slug;
      const lower = itemType.toLowerCase();

      return {
        ...prev,
        spec: {
          ...prev.spec,
          itemType,
          category: keepCategory ? prev.spec.category : "",
          typologySlug: nextTypologySlug,
          includeGrill: lower.includes("grill"),
        },
      };
    });
  };

  const handleSelectCategory = (category: string) => {
    const matched = categoryVisualOptions.find(
      (opt) => opt.value.toLowerCase() === category.trim().toLowerCase(),
    );
    const resolvedSlug =
      matched?.typologySlug ??
      resolveTypologyFromItemName(
        `${draft.spec.itemType} ${category}`.trim(),
      ).slug;
    const includesGrill =
      draft.spec.itemType.toLowerCase().includes("grill") ||
      category.toLowerCase().includes("grill");

    updateSpec({
      category,
      typologySlug: resolvedSlug,
      ...(includesGrill ? { includeGrill: true } : {}),
    });
  };

  const handleBack = () => {
    if (step === 1) {
      if (items.length > 0) {
        const docLabel = docType === "QUOTE" ? "quotation" : "invoice";
        Alert.alert(
          "Discard Draft?",
          `You have configured items in this ${docLabel}. Discard and go back?`,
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
      if (categoryVisualOptions.length > 0 && !draft.spec.category.trim()) {
        Alert.alert(
          "Missing Info",
          "Please pick a series / style or type your own.",
        );
        return;
      }
      setStep(4);
      return;
    }

    if (step === 4) {
      if (!draft.spec.color.trim()) {
        Alert.alert("Missing Info", "Please pick a color or finish.");
        return;
      }
      setStep(5);
      return;
    }

    if (step === 5) {
      if (!draft.spec.pipeDetail.trim()) {
        Alert.alert(
          "Missing Info",
          "Please pick a pipe / section size or type your own.",
        );
        return;
      }
      setStep(6);
      return;
    }

    if (step === 6) {
      if (!draft.rate.trim()) {
        const defaultRate = resolveDefaultRateForSelection(
          businessSettings,
          draft.spec.itemType,
        );
        if (defaultRate > 0) {
          setDraft((prev) =>
            prev.rate.trim() ? prev : { ...prev, rate: String(defaultRate) },
          );
        }
      }
      setStep(7);
    }
  };

  const commitDraftItem = (destination: "addAnother" | "preview") => {
    const wIn = parseDimensionToInches(draft.widthInches, measurementUnit);
    const hIn = parseDimensionToInches(draft.heightInches, measurementUnit);
    const r = parseFloat(draft.rate);
    const q = parseFloat(draft.quantity);

    if (wIn === null || !Number.isFinite(wIn) || wIn <= 0) {
      Alert.alert(
        "Check Width",
        `Please enter a valid width in ${measurementUnit}.`,
      );
      return;
    }
    if (hIn === null || !Number.isFinite(hIn) || hIn <= 0) {
      Alert.alert(
        "Check Height",
        `Please enter a valid height in ${measurementUnit}.`,
      );
      return;
    }
    if (!Number.isFinite(r) || r <= 0) {
      Alert.alert("Check Rate", "Rate per sq.ft must be more than 0.");
      return;
    }
    if (!Number.isFinite(q) || q <= 0) {
      Alert.alert("Check Quantity", "Number of pieces must be more than 0.");
      return;
    }

    const title = formatItemTitle(draft.spec.itemType, draft.spec.category);
    if (!title) {
      Alert.alert("Missing Info", "Please pick an item type.");
      return;
    }

    const area = calculateAreaSqftFromInches(
      wIn,
      hIn,
      businessSettings.minBillableSqft ?? 0,
      businessSettings.squareUpStepInches ?? 0,
    );
    const finalSpec: InvoiceItemSpecification = {
      ...draft.spec,
      typologySlug:
        draft.spec.typologySlug || resolveTypologyFromItemName(title).slug,
    };

    const calculated = calculateItem({
      name: title,
      length: round2(wIn),
      width: round2(hIn),
      rate: r,
      quantity: q,
      billableSqft: area.billableSqft,
      spec: finalSpec,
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
    setDraft(createEmptyDraft(businessSettings.customPresets?.defaultHardware));
    setStep(destination === "addAnother" ? 2 : 8);
  };

  const handleEditItem = (index: number) => {
    const target = items[index];
    if (!target) return;

    const formattedW = formatDimensionForInput(target.length, measurementUnit);
    const formattedH = formatDimensionForInput(target.width, measurementUnit);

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
      widthInches: formattedW,
      heightInches: formattedH,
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
    setDraft(createEmptyDraft(businessSettings.customPresets?.defaultHardware));
    setStep(2);
  };

  const handleGenerateDocument = async () => {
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
        docType,
        gstMode: "NONE",
        gstRate: 0,
        extraCharges: [],
        termsText,
        items: items.map((item) => ({
          name: item.name,
          length: item.length,
          width: item.width,
          rate: item.rate,
          quantity: item.quantity,
          billableSqft: item.totalSqft,
          spec: item.spec,
        })),
        discount: sanitizeNonNegativeMoney(parseFloat(discountText)),
        advancePayment: sanitizeNonNegativeMoney(parseFloat(advancePaymentText)),
      });

      setSelectedClient(null);
      setClientAddress("");
      setItems([]);
      setEditingIndex(null);
      setDraft(createEmptyDraft());
      setDiscountText("0");
      setAdvancePaymentText("0");
      setStep(1);

      const isQuote = created.docType === "QUOTE";
      const docWord = isQuote ? "Quotation" : "Invoice";
      Alert.alert(
        "Success",
        `${docWord} ${created.invoiceNo} generated successfully!`,
        [
          {
            text: isQuote ? "View Quotes" : "View Bills",
            style: "cancel",
            onPress: () => router.push("/(tabs)/invoices"),
          },
          {
            text: `View ${docWord}`,
            onPress: () => router.replace(`/invoice/${created.id}`),
          },
        ],
      );
    } catch (error) {
      const message =
        error instanceof AppError
          ? error.message
          : "Failed to save document locally.";
      Alert.alert("Validation Error", message);
    } finally {
      setSaving(false);
    }
  };

  const stepInfo = getStepMeta(step, docType);
  const showContinueFooter = step >= 1 && step <= 6;

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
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
            <Animated.View
              key={`wizard-step-${step}`}
              entering={FadeInRight.duration(220)}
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
                  label="Choose Work Type"
                  visualOptions={itemTypeVisualOptions}
                  selectedValue={draft.spec.itemType}
                  onChange={handleSelectItemType}
                  columns={2}
                  renderThumbnail={(option) => (
                    <WizardOptionSvg
                      visualKey={option.visualKey}
                      typologySlug={option.typologySlug}
                      finishColor={draft.spec.color}
                      size={54}
                    />
                  )}
                  customPlaceholder="e.g. Balcony Railing / Glass Canopy"
                />
              )}

              {step === 3 && (
                <OptionSelectorGrid
                  key={`step-3-category-${draft.spec.itemType}`}
                  label={
                    draft.spec.itemType
                      ? `${draft.spec.itemType} — Series & Style`
                      : "Series & Style"
                  }
                  visualOptions={categoryVisualOptions}
                  selectedValue={draft.spec.category}
                  onChange={handleSelectCategory}
                  columns={2}
                  renderThumbnail={(option) => (
                    <WizardOptionSvg
                      visualKey={option.visualKey}
                      typologySlug={option.typologySlug}
                      finishColor={draft.spec.color}
                      includeGrill={draft.spec.includeGrill}
                      size={54}
                    />
                  )}
                  customPlaceholder="e.g. Heavy Duty 3-Track Custom"
                />
              )}

              {step === 4 && (
                <OptionSelectorGrid
                  key="step-4-color"
                  label="Color / Finish"
                  visualOptions={finishVisualOptions}
                  selectedValue={draft.spec.color}
                  onChange={(color) => updateSpec({ color })}
                  columns={2}
                  customPlaceholder="e.g. Matte Charcoal / Golden Oak"
                />
              )}

              {step === 5 && (
                <StageDetailsStep
                  itemType={draft.spec.itemType}
                  glassType={draft.spec.glassType ?? ""}
                  includeGrill={Boolean(draft.spec.includeGrill)}
                  pipeDetail={draft.spec.pipeDetail}
                  typologySlug={draft.spec.typologySlug}
                  finishColor={draft.spec.color}
                  glassOptions={glassTypeVisualOptions}
                  pipeOptions={pipeDetailVisualOptions}
                  onChangeGlassType={(glassType) => updateSpec({ glassType })}
                  onChangeIncludeGrill={(includeGrill) =>
                    updateSpec({ includeGrill })
                  }
                  onChangePipeDetail={(pipeDetail) =>
                    updateSpec({ pipeDetail })
                  }
                />
              )}

              {step === 6 && (
                <StageHardwareStep
                  itemType={draft.spec.itemType}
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
                  unit={measurementUnit}
                  typologySlug={
                    draft.spec.typologySlug ||
                    resolveTypologyFromItemName(
                      formatItemTitle(draft.spec.itemType, draft.spec.category),
                    ).slug
                  }
                  finishColor={draft.spec.color}
                  includeGrill={draft.spec.includeGrill}
                  minBillableSqft={businessSettings.minBillableSqft}
                  squareUpStepInches={businessSettings.squareUpStepInches}
                  isEditingItem={editingIndex !== null}
                  docType={docType}
                  onChangeFloor={(floorLocation) =>
                    updateSpec({ floorLocation })
                  }
                  onChangeRoom={(roomLocation) => updateSpec({ roomLocation })}
                  onChangeUnit={setMeasurementUnit}
                  onChangeWidth={(widthInches) =>
                    setDraft((prev) => ({ ...prev, widthInches }))
                  }
                  onChangeHeight={(heightInches) =>
                    setDraft((prev) => ({ ...prev, heightInches }))
                  }
                  onChangeRate={(rate) =>
                    setDraft((prev) => ({ ...prev, rate }))
                  }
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
                  docType={docType}
                  docTypeLocked={lockDocType}
                  termsText={termsText}
                  subtotal={totals.subtotal}
                  discountText={discountText}
                  advancePaymentText={advancePaymentText}
                  grandTotal={totals.balanceDue}
                  saving={saving}
                  onChangeDocType={setDocType}
                  onChangeTerms={setTermsText}
                  onChangeDiscount={setDiscountText}
                  onChangeAdvancePayment={setAdvancePaymentText}
                  onEditItem={handleEditItem}
                  onRemoveItem={handleRemoveItem}
                  onAddAnotherItem={handleAddAnotherFromPreview}
                  onGenerateInvoice={handleGenerateDocument}
                />
              )}
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>

        {showContinueFooter && (
          <View
            style={[
              IOS_GLASS_DOCK,
              {
                position: "absolute",
                left: 16,
                right: 16,
                bottom: Math.max(insets.bottom, 12),
                borderRadius: 32,
                padding: 10,
              },
            ]}
          >
            <IosPrimaryButton
              title="Continue"
              icon="arrow-forward"
              onPress={handleNext}
              variant="primary"
            />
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
    </LinearGradient>
  );
};
