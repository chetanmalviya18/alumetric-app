import { COLORS } from "@/core/theme/colors";
import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.slate,
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: "#f1f5f9",
          height: 60 + insets.bottom,
          paddingBottom: insets.bottom,
          elevation: 0,
          backgroundColor: "#ffffff",
        },
        tabBarLabelStyle: {
          fontFamily: "Manrope_600SemiBold",
          fontSize: 11,
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => (
            <MaterialIcons
              name="home-filled"
              size={26}
              color={typeof color === "string" ? color : COLORS.primary}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="invoices"
        options={{
          title: "Invoices",
          tabBarIcon: ({ color }) => (
            <MaterialCommunityIcons
              name="file-document"
              size={26}
              color={typeof color === "string" ? color : COLORS.primary}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="clients"
        options={{
          title: "Clients",
          tabBarIcon: ({ color }) => (
            <MaterialIcons
              name="person"
              size={26}
              color={typeof color === "string" ? color : COLORS.primary}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) => (
            <MaterialIcons
              name="settings"
              size={26}
              color={typeof color === "string" ? color : COLORS.primary}
            />
          ),
        }}
      />
    </Tabs>
  );
}
