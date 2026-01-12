import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";

import { useColorScheme } from "@/hooks/use-color-scheme";
// ✅ IMPORT TRANSACTION PROVIDER
import { TransactionProvider } from "../context/TransactionContext";

// Mencegah splash screen hilang otomatis (opsional, bisa dihapus jika mau)
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // --- BAGIAN FONT DIHAPUS AGAR TIDAK ERROR ---
  // Kita langsung sembunyikan splash screen saat komponen dimuat
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    // ✅ 1. BUNGKUS APLIKASI DENGAN TRANSACTION PROVIDER
    <TransactionProvider>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <Stack>
          {/* Halaman Tab Utama */}
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

          {/* ✅ 2. REGISTER HALAMAN MODAL ADD TRANSACTION */}
          <Stack.Screen
            name="addTransaction"
            options={{
              presentation: "modal", // Agar muncul sebagai popup/modal
              headerShown: false, // Sembunyikan header default
            }}
          />

          {/* Halaman Not Found */}
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </TransactionProvider>
  );
}
