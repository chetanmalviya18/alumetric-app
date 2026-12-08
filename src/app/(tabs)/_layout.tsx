import { COLORS, IOS_GLASS_PILL } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Tabs } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const LENS_SPRING = {
  damping: 20,
  stiffness: 260,
  mass: 0.75,
};

interface TabRouteItem {
  key: string;
  name: string;
  params?: object;
}

interface FloatingTabDescriptorOptions {
  title?: string;
  tabBarLabel?: unknown;
  tabBarAccessibilityLabel?: string;
  tabBarIcon?: (props: {
    focused: boolean;
    color: string;
    size: number;
  }) => React.ReactNode;
}

interface TabEmitter {
  emit: (event: {
    type: "tabPress" | "tabLongPress";
    target: string;
    canPreventDefault?: boolean;
  }) => { defaultPrevented?: boolean };
}

interface FloatingTabBarProps {
  state: {
    index: number;
    routes: TabRouteItem[];
  };
  descriptors: Record<
    string,
    {
      options: FloatingTabDescriptorOptions;
      navigation?: {
        emit?: TabEmitter["emit"];
        navigate?: (name: string, params?: object) => void;
      };
    }
  >;
  emitter?: TabEmitter;
  navigateToTab?: (routeKey: string) => void;
  navigation?: {
    emit?: TabEmitter["emit"];
    navigate?: (name: string, params?: object) => void;
  };
}

function FloatingLiquidTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  navigation,
}: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 12) + 4;
  const [rowWidth, setRowWidth] = useState(0);
  const hasPositionedRef = useRef(false);
  const lensX = useSharedValue(0);

  const tabCount = Math.max(state.routes.length, 1);
  const tabWidth = rowWidth > 0 ? rowWidth / tabCount : 0;

  useEffect(() => {
    if (tabWidth <= 0) return;
    const targetX = state.index * tabWidth;
    if (!hasPositionedRef.current) {
      hasPositionedRef.current = true;
      lensX.set(targetX);
      return;
    }
    lensX.set(withSpring(targetX, LENS_SPRING));
  }, [lensX, state.index, tabWidth]);

  const lensStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: lensX.value }],
  }));

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 22,
        right: 22,
        bottom: bottomOffset,
      }}
    >
      <View
        style={[
          IOS_GLASS_PILL,
          {
            height: 64,
            borderRadius: 999,
            padding: 5,
            backgroundColor: "#FFFFFF",
            borderWidth: 1,
            borderColor: "#E2E8F0",
            shadowColor: "#0f172a",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.1,
            shadowRadius: 18,
            elevation: 10,
          },
        ]}
      >
        <View
          onLayout={(e) => {
            const width = e.nativeEvent.layout.width;
            if (Math.abs(width - rowWidth) > 0.5) {
              setRowWidth(width);
            }
          }}
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            position: "relative",
          }}
        >
          {tabWidth > 0 && (
            <Animated.View
              pointerEvents="none"
              style={[
                {
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: 0,
                  width: tabWidth,
                  borderRadius: 999,
                  backgroundColor: "#E8EEF3",
                  borderWidth: 1,
                  borderColor: "#DCE5EE",
                },
                lensStyle,
              ]}
            />
          )}

          {state.routes.map((route, index) => {
            const descriptor = descriptors[route.key];
            const { options } = descriptor;
            const isFocused = state.index === index;
            const label =
              typeof options.tabBarLabel === "string"
                ? options.tabBarLabel
                : options.title ?? route.name;
            const tint = isFocused ? COLORS.iosBlue : COLORS.textTertiary;

            const onPress = () => {
              const activeEmitter =
                emitter ?? navigation ?? descriptor.navigation;
              const event = activeEmitter?.emit?.({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event?.defaultPrevented) {
                try {
                  void Haptics.selectionAsync();
                } catch {
                  // Ignore on unsupported platforms
                }
                if (navigateToTab) {
                  navigateToTab(route.key);
                } else {
                  navigation?.navigate?.(route.name, route.params);
                }
              }
            };

            const onLongPress = () => {
              const activeEmitter =
                emitter ?? navigation ?? descriptor.navigation;
              activeEmitter?.emit?.({
                type: "tabLongPress",
                target: route.key,
              });
            };

            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                onPress={onPress}
                onLongPress={onLongPress}
                style={{
                  flex: 1,
                  height: "100%",
                  borderRadius: 999,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {options.tabBarIcon
                  ? options.tabBarIcon({
                      focused: isFocused,
                      color: tint,
                      size: 21,
                    })
                  : null}
                <Text
                  numberOfLines={1}
                  style={{
                    color: tint,
                    fontSize: 10,
                    fontWeight: isFocused ? "700" : "600",
                    fontFamily: "Manrope_600SemiBold",
                    marginTop: 2,
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
      }}
      tabBar={(props) => (
        <FloatingLiquidTabBar
          {...(props as unknown as FloatingTabBarProps)}
        />
      )}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={21}
              color={typeof color === "string" ? color : COLORS.iosBlue}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="invoices"
        options={{
          title: "Bills",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "receipt" : "receipt-outline"}
              size={21}
              color={typeof color === "string" ? color : COLORS.iosBlue}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="clients"
        options={{
          title: "Customers",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "people" : "people-outline"}
              size={21}
              color={typeof color === "string" ? color : COLORS.iosBlue}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "settings" : "settings-outline"}
              size={21}
              color={typeof color === "string" ? color : COLORS.iosBlue}
            />
          ),
        }}
      />
    </Tabs>
  );
}
