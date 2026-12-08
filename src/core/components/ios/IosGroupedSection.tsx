import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import React from "react";
import { Text, View } from "react-native";

interface IosGroupedSectionProps {
  header?: string;
  footer?: string;
  rightHeader?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const IosGroupedSection = ({
  header,
  footer,
  rightHeader,
  children,
  className = "",
}: IosGroupedSectionProps) => (
  <View className={className}>
    {(header || rightHeader) && (
      <View className="flex-row items-center justify-between px-4 mb-2">
        {header ? (
          <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
            {header}
          </Text>
        ) : (
          <View />
        )}
        {rightHeader ?? null}
      </View>
    )}
    <View
      style={IOS_GLASS_SURFACE}
      className="rounded-3xl overflow-hidden"
    >
      {children}
    </View>
    {footer ? (
      <Text className="text-[12px] text-[#5E6B7A] px-4 mt-1.5 leading-4">
        {footer}
      </Text>
    ) : null}
  </View>
);
