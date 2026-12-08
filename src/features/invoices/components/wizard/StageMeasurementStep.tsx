import {
  IosPrimaryButton,
  IosSegmentedControl,
  IosSegmentOption,
} from "@/core/components/ios";
import {
  calculateAreaSqftFromInches,
  calculateItem,
  DimensionUnit,
  DocumentType,
  FLOOR_LOCATION_OPTIONS,
  formatDimension,
  formatDimensionForInput,
  formatInchesAsFraction,
  parseDimensionToInches,
  ROOM_LOCATION_OPTIONS,
  round2,
} from "@/core/domain";
import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import { FabricationDiagram } from "@/features/drawing/FabricationDiagram";
import { OptionSelectorGrid } from "@/features/invoices/components/wizard/OptionSelectorGrid";
import React from "react";
import { Text, TextInput, View } from "react-native";

interface StageMeasurementStepProps {
  floorLocation: string;
  roomLocation: string;
  widthInches: string;
  heightInches: string;
  rate: string;
  quantity: string;
  unit?: DimensionUnit;
  typologySlug?: string;
  finishColor?: string;
  includeGrill?: boolean;
  minBillableSqft?: number;
  squareUpStepInches?: number;
  isEditingItem: boolean;
  docType?: DocumentType;
  onChangeFloor: (floor: string) => void;
  onChangeRoom: (room: string) => void;
  onChangeUnit?: (nextUnit: DimensionUnit) => void;
  onChangeWidth: (value: string) => void;
  onChangeHeight: (value: string) => void;
  onChangeRate: (value: string) => void;
  onChangeQuantity: (value: string) => void;
  onSaveAndAddAnother: () => void;
  onSaveAndPreview: () => void;
}

const UNIT_OPTIONS: readonly IosSegmentOption<DimensionUnit>[] = [
  { key: "inch", label: "Inch" },
  { key: "feet", label: "Feet" },
  { key: "mm", label: "MM" },
];

export const StageMeasurementStep = ({
  floorLocation,
  roomLocation,
  widthInches,
  heightInches,
  rate,
  quantity,
  unit = "inch",
  typologySlug = "sliding_18mm_2t",
  finishColor,
  includeGrill,
  minBillableSqft = 0,
  squareUpStepInches = 0,
  isEditingItem,
  docType = "INVOICE",
  onChangeFloor,
  onChangeRoom,
  onChangeUnit,
  onChangeWidth,
  onChangeHeight,
  onChangeRate,
  onChangeQuantity,
  onSaveAndAddAnother,
  onSaveAndPreview,
}: StageMeasurementStepProps) => {
  const wIn = parseDimensionToInches(widthInches, unit) ?? 0;
  const hIn = parseDimensionToInches(heightInches, unit) ?? 0;
  const r = parseFloat(rate) || 0;
  const q = parseFloat(quantity) || 0;

  const area = calculateAreaSqftFromInches(
    wIn,
    hIn,
    minBillableSqft,
    squareUpStepInches,
  );
  const amount = calculateItem({
    name: "",
    length: wIn,
    width: hIn,
    rate: r,
    quantity: q,
    billableSqft: area.billableSqft,
  }).total;
  const hasRoundingAdjustment =
    area.rawSqft > 0 && area.billableSqft !== area.rawSqft;

  const handleSwitchUnit = (nextUnit: DimensionUnit) => {
    if (nextUnit === unit || !onChangeUnit) return;
    if (wIn > 0) {
      onChangeWidth(formatDimensionForInput(wIn, nextUnit));
    }
    if (hIn > 0) {
      onChangeHeight(formatDimensionForInput(hIn, nextUnit));
    }
    onChangeUnit(nextUnit);
  };

  return (
    <View className="gap-6">
      {/* Live Colorful Drawing Card */}
      <View
        style={IOS_GLASS_SURFACE}
        className="p-4 rounded-3xl items-center"
      >
        <View className="w-full flex-row items-center justify-between mb-2">
          <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
            Live Window / Door Drawing
          </Text>
          {finishColor ? (
            <View className="px-3 py-1 rounded-full bg-[#E8EEF3]">
              <Text className="text-[11px] font-semibold text-[#2b3d4f]">
                {finishColor}
                {includeGrill ? " + Grill" : ""}
              </Text>
            </View>
          ) : null}
        </View>
        <FabricationDiagram
          typologySlug={typologySlug}
          widthInches={wIn > 0 ? wIn : 60}
          heightInches={hIn > 0 ? hIn : 48}
          widthLabel={wIn > 0 ? formatDimension(wIn, unit) : "Width"}
          heightLabel={hIn > 0 ? formatDimension(hIn, unit) : "Height"}
          finishColor={finishColor}
          includeGrill={includeGrill}
          displayWidth={240}
          displayHeight={165}
        />
      </View>

      {/* Floor Location */}
      <OptionSelectorGrid
        label="Floor"
        options={FLOOR_LOCATION_OPTIONS}
        selectedValue={floorLocation}
        onChange={onChangeFloor}
        columns={2}
        iconName="layers"
        customPlaceholder="e.g. Fourth Floor / Basement"
      />

      {/* Window / Room Location */}
      <OptionSelectorGrid
        label="Room / Area"
        options={ROOM_LOCATION_OPTIONS}
        selectedValue={roomLocation}
        onChange={onChangeRoom}
        columns={2}
        iconName="meeting-room"
        customPlaceholder="e.g. Pooja Room / Terrace"
      />

      {/* Dimensions & Billing Rate Card */}
      <View
        style={IOS_GLASS_SURFACE}
        className="p-5 rounded-3xl"
      >
        <View className="flex-row items-center justify-between mb-3 gap-3">
          <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
            Size &amp; Rate
          </Text>
          {onChangeUnit ? (
            <View className="w-44">
              <IosSegmentedControl
                options={UNIT_OPTIONS}
                selectedKey={unit}
                onChange={handleSwitchUnit}
                compact
              />
            </View>
          ) : null}
        </View>

        {unit === "inch" && (
          <Text className="text-[11px] text-[#8E8E93] mb-3">
            Tip: You can type fractions like 48 1/2 or 36 3/4
          </Text>
        )}

        <View className="flex-row gap-3 mb-3">
          <View className="flex-1">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1">
              Width ({unit})
            </Text>
            <TextInput
              className="bg-[#F1F5F9] rounded-2xl px-3.5 h-12 text-[17px] font-bold text-[#0F172A]"
              placeholder={unit === "inch" ? "48 1/2" : "0"}
              placeholderTextColor="#94A3B8"
              keyboardType={unit === "inch" ? "default" : "numeric"}
              value={widthInches}
              onChangeText={onChangeWidth}
            />
          </View>

          <View className="flex-1">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1">
              Height ({unit})
            </Text>
            <TextInput
              className="bg-[#F1F5F9] rounded-2xl px-3.5 h-12 text-[17px] font-bold text-[#0F172A]"
              placeholder={unit === "inch" ? "36" : "0"}
              placeholderTextColor="#94A3B8"
              keyboardType={unit === "inch" ? "default" : "numeric"}
              value={heightInches}
              onChangeText={onChangeHeight}
            />
          </View>
        </View>

        {wIn > 0 && hIn > 0 && (
          <View className="gap-1.5 mb-3">
            <Text className="text-[12px] font-semibold text-[#2b3d4f]">
              Exact size: {formatInchesAsFraction(wIn)} ×{" "}
              {formatInchesAsFraction(hIn)} ({round2(wIn / 12)} ft ×{" "}
              {round2(hIn / 12)} ft)
            </Text>
            {(Math.abs(area.billableWidthInches - wIn) > 0.01 ||
              Math.abs(area.billableHeightInches - hIn) > 0.01) && (
              <View className="bg-[#E8EEF3] rounded-xl px-3 py-1.5 self-start">
                <Text className="text-[12px] font-bold text-[#2b3d4f]">
                  Rounded Size (ft): {round2(area.billableWidthInches / 12)} ft ×{" "}
                  {round2(area.billableHeightInches / 12)} ft (
                  {area.billableWidthInches}&quot; ×{" "}
                  {area.billableHeightInches}&quot;)
                </Text>
              </View>
            )}
          </View>
        )}

        <View className="flex-row gap-3 mb-4">
          <View className="flex-1">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1">
              Rate (₹ / sq.ft)
            </Text>
            <TextInput
              className="bg-[#F1F5F9] rounded-2xl px-3.5 h-12 text-[17px] font-bold text-[#0F172A]"
              placeholder="350"
              placeholderTextColor="#94A3B8"
              keyboardType="numeric"
              value={rate}
              onChangeText={onChangeRate}
            />
          </View>

          <View className="flex-1">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1">
              No. of Pieces
            </Text>
            <TextInput
              className="bg-[#F1F5F9] rounded-2xl px-3.5 h-12 text-[17px] font-bold text-[#0F172A]"
              placeholder="1"
              placeholderTextColor="#94A3B8"
              keyboardType="numeric"
              value={quantity}
              onChangeText={onChangeQuantity}
            />
          </View>
        </View>

        {/* Live Area & Amount Summary */}
        <View className="bg-[#F1F5F9] rounded-2xl p-4 flex-row justify-between items-center">
          <View className="flex-1 pr-2">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
              Total Sq.Ft
            </Text>
            <Text className="text-[20px] font-bold text-[#0F172A]">
              {area.billableSqft.toFixed(2)}
            </Text>
            {hasRoundingAdjustment ? (
              <Text className="text-[11px] text-[#FF9500] font-semibold mt-0.5">
                Raw {area.rawSqft.toFixed(2)} sq.ft • Shop minimum/rounding applied
              </Text>
            ) : null}
          </View>

          <View className="items-end">
            <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
              Item Amount
            </Text>
            <Text className="text-[20px] font-bold text-[#2b3d4f]">
              ₹ {amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </Text>
          </View>
        </View>
      </View>

      {/* Step 7 Action Buttons */}
      <View className="gap-3">
        <IosPrimaryButton
          title={
            isEditingItem
              ? `Update & View ${docType === "QUOTE" ? "Quote" : "Invoice"}`
              : `Save & View ${docType === "QUOTE" ? "Quote" : "Invoice"}`
          }
          icon="eye-outline"
          onPress={onSaveAndPreview}
          variant="primary"
        />

        <IosPrimaryButton
          title={
            isEditingItem ? "Update & Add Next Item" : "Save & Add Next Item"
          }
          icon="add-circle-outline"
          onPress={onSaveAndAddAnother}
          variant="secondary"
        />
      </View>
    </View>
  );
};
