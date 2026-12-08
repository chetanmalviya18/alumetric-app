import { AppLogo } from "@/core/components/Logo";
import { getContainer } from "@/core/container";
import { COLORS } from "@/core/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import * as LocalAuthentication from "expo-local-authentication";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  AppStateStatus,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface AppLockGateProps {
  children: React.ReactNode;
}

const RELOCK_BACKGROUND_MS = 60_000;

/**
 * Optional offline biometric/device-PIN lock gate controlled by BusinessSettings.appLockEnabled.
 */
export const AppLockGate = ({ children }: AppLockGateProps) => {
  const [checking, setChecking] = useState(true);
  const [locked, setLocked] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const backgroundAtRef = useRef<number | null>(null);
  const enabledRef = useRef(false);

  const runAuth = useCallback(async () => {
    setAuthenticating(true);
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!hasHardware || !isEnrolled) {
        setLocked(false);
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Unlock AluMetric",
        fallbackLabel: "Use Device PIN",
      });
      if (result.success) {
        setLocked(false);
      } else {
        setLocked(true);
      }
    } catch {
      setLocked(false);
    } finally {
      setAuthenticating(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    getContainer()
      .settingsService.getSettings()
      .then(async (settings) => {
        if (!active) return;
        const enabled = Boolean(settings.appLockEnabled);
        enabledRef.current = enabled;
        if (enabled) {
          setLocked(true);
          setChecking(false);
          await runAuth();
        } else {
          setLocked(false);
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) {
          setLocked(false);
          setChecking(false);
        }
      });

    return () => {
      active = false;
    };
  }, [runAuth]);

  useEffect(() => {
    const handleStateChange = async (nextState: AppStateStatus) => {
      if (nextState === "background") {
        backgroundAtRef.current = Date.now();
      } else if (nextState === "active") {
        const bgAt = backgroundAtRef.current;
        backgroundAtRef.current = null;
        if (bgAt && Date.now() - bgAt > RELOCK_BACKGROUND_MS) {
          try {
            const settings = await getContainer().settingsService.getSettings();
            enabledRef.current = Boolean(settings.appLockEnabled);
            if (enabledRef.current) {
              setLocked(true);
              await runAuth();
            }
          } catch {
            // Keep current state
          }
        }
      }
    };

    const sub = AppState.addEventListener("change", handleStateChange);
    return () => sub.remove();
  }, [runAuth]);

  if (checking) {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (locked) {
    return (
      <View className="flex-1 bg-white items-center justify-center px-8">
        <View className="mb-5">
          <AppLogo size={72} ringColor="#FFFFFF" />
        </View>
        <View className="flex-row items-center gap-1.5 mb-1">
          <MaterialIcons name="lock" size={18} color={COLORS.primary} />
          <Text className="text-xl font-extrabold text-primary">
            AluMetric Locked
          </Text>
        </View>
        <Text className="text-xs text-slate-500 text-center mb-6">
          Authenticate with biometrics or your device PIN to access your offline
          business records.
        </Text>
        <TouchableOpacity
          onPress={runAuth}
          disabled={authenticating}
          className="bg-primary px-8 py-3.5 rounded-xl flex-row items-center gap-2"
        >
          {authenticating ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <MaterialIcons name="fingerprint" size={20} color="#fff" />
              <Text className="text-white font-bold text-sm">Unlock</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return <>{children}</>;
};
