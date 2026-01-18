import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { COLORS } from "../theme/colors";

export default function SplashScreen() {
  const router = useRouter();
  const progress = useRef(new Animated.Value(0)).current;
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 2500,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        router.replace("/(tabs)/home");
      }
    });

    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
  }, []);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "360deg"],
  });

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Swiss Style White Border Frames (Optional visual polish) */}
      <View
        style={[styles.borderFrame, { top: 0, height: 24, width: "100%" }]}
      />
      <View
        style={[styles.borderFrame, { bottom: 0, height: 24, width: "100%" }]}
      />
      <View
        style={[styles.borderFrame, { left: 0, width: 24, height: "100%" }]}
      />
      <View
        style={[styles.borderFrame, { right: 0, width: 24, height: "100%" }]}
      />

      {/* Main Content */}
      <View style={styles.contentWrapper}>
        <View style={styles.logoContainer}>
          <LinearGradient
            colors={[COLORS.primary, COLORS.secondary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoGradient}
          >
            {/* Compass Icon for fabrication/measurement theme */}
            <MaterialIcons name="architecture" size={64} color="#ffffff" />
          </LinearGradient>
          <View style={styles.notificationDot} />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.titleMain}>Aluminium</Text>
          <View style={styles.subtitleRow}>
            <Text style={styles.subtitleThin}>Invoice </Text>
            <Text style={styles.subtitleBold}>Pro</Text>
          </View>
        </View>

        <View style={styles.separator} />

        <Text style={styles.description}>
          Smart Billing for Aluminium Fabricators
        </Text>
      </View>

      {/* Loader Footer */}
      <View style={styles.footerContainer}>
        <View style={styles.loadingRow}>
          <Animated.View style={{ transform: [{ rotate: spin }] }}>
            <MaterialIcons
              name="autorenew"
              size={14}
              color="rgba(43, 61, 79, 0.3)"
            />
          </Animated.View>
          <Text style={styles.loadingText}>Initializing</Text>
        </View>
        <View style={styles.progressBarTrack}>
          <Animated.View
            style={[styles.progressBarFill, { width: progressWidth }]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  borderFrame: {
    position: "absolute",
    backgroundColor: "#ffffff",
    zIndex: 40,
  },
  contentWrapper: {
    zIndex: 10,
    alignItems: "center",
  },
  logoContainer: {
    marginBottom: 40,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
  },
  logoGradient: {
    width: 120,
    height: 120,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  notificationDot: {
    position: "absolute",
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: "#ffffff",
  },
  textContainer: {
    alignItems: "center",
  },
  titleMain: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 32,
    color: COLORS.primary,
    textTransform: "uppercase",
    letterSpacing: -0.5,
  },
  subtitleRow: {
    flexDirection: "row",
    marginTop: 2,
  },
  subtitleThin: {
    fontFamily: "Manrope_300Light",
    fontSize: 32,
    color: COLORS.primary,
    textTransform: "uppercase",
    letterSpacing: 4,
  },
  subtitleBold: {
    fontFamily: "Manrope_700Bold",
    fontSize: 32,
    color: "rgba(43, 61, 79, 0.5)",
    textTransform: "uppercase",
    letterSpacing: 4,
  },
  separator: {
    width: 40,
    height: 1.5,
    backgroundColor: "rgba(43, 61, 79, 0.15)",
    marginVertical: 30,
  },
  description: {
    fontFamily: "Manrope_500Medium",
    color: "rgba(43, 61, 79, 0.6)",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 3,
    textAlign: "center",
    maxWidth: 260,
  },
  footerContainer: {
    position: "absolute",
    bottom: 100,
    width: 180,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 10,
  },
  loadingText: {
    fontFamily: "Manrope_700Bold",
    color: "rgba(43, 61, 79, 0.3)",
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 4,
  },
  progressBarTrack: {
    height: 2,
    width: "100%",
    backgroundColor: "rgba(43, 61, 79, 0.08)",
    borderRadius: 1,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
  },
});
