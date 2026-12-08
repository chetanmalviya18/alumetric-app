import { AppLogo } from "@/core/components/Logo";
import {
  COLORS,
  IOS_AMBIENT_GRADIENT,
  IOS_CARD_SHADOW,
} from "@/core/theme/colors";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Line } from "react-native-svg";

const ENTRANCE_DURATION_MS = 450;
const SPLASH_DURATION_MS = 1150;

export default function SplashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [progress] = useState(() => new Animated.Value(0));
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.94));
  const [translateY] = useState(() => new Animated.Value(10));

  useEffect(() => {
    let active = true;

    const entranceAnim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: ENTRANCE_DURATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: ENTRANCE_DURATION_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    const progressAnim = Animated.timing(progress, {
      toValue: 1,
      duration: SPLASH_DURATION_MS,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: false,
    });

    entranceAnim.start();
    progressAnim.start(({ finished }) => {
      if (finished && active) {
        router.replace("/(tabs)/home");
      }
    });

    return () => {
      active = false;
      entranceAnim.stop();
      progressAnim.stop();
    };
  }, [opacity, progress, router, scale, translateY]);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <LinearGradient
      colors={[...IOS_AMBIENT_GRADIENT]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0.4, y: 1 }}
      style={styles.container}
    >
      <StatusBar style="dark" />

      {/* Subtle Architectural Blueprint Geometry */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg width="100%" height="100%" viewBox="0 0 400 840" preserveAspectRatio="xMidYMid slice">
          <Line x1="28" y1="0" x2="28" y2="840" stroke="rgba(43, 61, 79, 0.05)" strokeWidth="1" />
          <Line x1="372" y1="0" x2="372" y2="840" stroke="rgba(43, 61, 79, 0.05)" strokeWidth="1" />
          <Line x1="0" y1="140" x2="400" y2="140" stroke="rgba(43, 61, 79, 0.04)" strokeWidth="1" />
          <Line x1="0" y1="700" x2="400" y2="700" stroke="rgba(43, 61, 79, 0.04)" strokeWidth="1" />
          <Circle
            cx="200"
            cy="390"
            r="146"
            stroke="rgba(43, 61, 79, 0.06)"
            strokeWidth="1"
            strokeDasharray="6 6"
            fill="none"
          />
          <Circle
            cx="200"
            cy="390"
            r="196"
            stroke="rgba(43, 61, 79, 0.04)"
            strokeWidth="1"
            fill="none"
          />
        </Svg>
      </View>

      {/* Main Brand Hero */}
      <Animated.View
        style={[
          styles.heroWrapper,
          {
            opacity,
            transform: [{ scale }, { translateY }],
          },
        ]}
      >
        {/* Liquid Glass Outer Halo */}
        <View style={styles.glassHalo}>
          <AppLogo size={96} ringColor="#FCFDFE" />
        </View>

        <Text style={styles.titleMain}>AluMetric</Text>
        <Text style={styles.tagline}>Precision Billing &amp; Fabrication</Text>

        <View style={styles.capabilityPill}>
          <Text style={styles.capabilityText}>Quotations · Invoices · Cut-Lists</Text>
        </View>
      </Animated.View>

      {/* Safe-Area Footer Loader */}
      <View
        style={[
          styles.footerContainer,
          { bottom: Math.max(insets.bottom + 28, 40) },
        ]}
      >
        <Text style={styles.statusLabel}>Preparing workspace</Text>
        <View style={styles.progressBarTrack}>
          <Animated.View
            style={[styles.progressBarFill, { width: progressWidth }]}
          />
        </View>
        <Text style={styles.versionText}>v1.0</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  heroWrapper: {
    alignItems: "center",
    paddingHorizontal: 24,
  },
  glassHalo: {
    width: 124,
    height: 124,
    borderRadius: 34,
    backgroundColor: "#FCFDFE",
    borderWidth: 1,
    borderColor: "rgba(43, 61, 79, 0.09)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 26,
    ...IOS_CARD_SHADOW,
  },
  titleMain: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 32,
    color: COLORS.primary,
    textTransform: "uppercase",
    letterSpacing: 1.8,
  },
  tagline: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 6,
    letterSpacing: 0.4,
  },
  capabilityPill: {
    marginTop: 18,
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    borderWidth: 1,
    borderColor: "rgba(43, 61, 79, 0.1)",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  capabilityText: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 11,
    color: COLORS.primary,
    letterSpacing: 0.6,
  },
  footerContainer: {
    position: "absolute",
    alignItems: "center",
    width: 200,
  },
  statusLabel: {
    fontFamily: "Manrope_600SemiBold",
    fontSize: 10,
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1.6,
    marginBottom: 8,
  },
  progressBarTrack: {
    height: 3,
    width: "100%",
    backgroundColor: COLORS.iosTintLight,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
    borderRadius: 999,
  },
  versionText: {
    fontFamily: "Manrope_500Medium",
    fontSize: 10,
    color: COLORS.textTertiary,
    marginTop: 10,
    letterSpacing: 1,
  },
});
