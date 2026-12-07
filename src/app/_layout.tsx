import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
} from "@expo-google-fonts/manrope";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { View } from "react-native";

// 1. Import your global CSS file for NativeWind to work
import { DatabaseProvider } from "@/core/providers/DatabaseProvider";
import "../global.css";

// 2. Keep the splash screen visible while fonts are loading
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // 3. Load the fonts you need
  const [fontsLoaded] = useFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });

  // 4. Hide splash screen once fonts are ready
  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  // 5. If fonts aren't loaded yet, show nothing (or a loading spinner)
  if (!fontsLoaded) {
    return <View />;
  }

  return (
    <DatabaseProvider>
      <StatusBar style="dark" backgroundColor="#ffffff" translucent={false} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#ffffff" }, // Default white bg
        }}
      >
        {/* The Landing/Splash logic */}
        <Stack.Screen name="index" options={{ headerShown: false }} />

        {/* Main App Entry (Bottom Tabs) */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* Modal: Create Invoice */}
        <Stack.Screen
          name="invoice/create"
          options={{
            title: "Create New Invoice",
            headerShown: false,
            presentation: "modal",
            headerTitleStyle: { fontFamily: "Manrope_700Bold" },
          }}
        />

        {/* Screen: Client Details */}
        <Stack.Screen
          name="client/[id]"
          options={{
            title: "Client Details",
            headerShown: false,
            headerTitleStyle: { fontFamily: "Manrope_700Bold" },
          }}
        />
      </Stack>
    </DatabaseProvider>
  );
}
