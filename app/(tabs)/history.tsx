import React, { useMemo, useState } from "react";
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTransactions } from "../../context/TransactionContext"; // Pastikan path ini benar

// Definisikan warna di sini atau import dari constants/theme.ts
const COLORS = {
  primary: "#2563EB",
  red: "#EF4444",
  green: "#10B981",
  bg: "#F3F4F6",
  white: "#FFFFFF",
  textLight: "#6B7280",
};

export default function HistoryScreen() {
  const { history } = useTransactions();
  const [filter, setFilter] = useState<
    "All" | "Today" | "This Week" | "This Month"
  >("All");

  // --- LOGIKA FILTER TANGGAL ---
  const isToday = (dateStr: string) => {
    const today = new Date().toISOString().split("T")[0];
    return dateStr === today;
  };

  const isThisWeek = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const firstDay = new Date(today.setDate(today.getDate() - today.getDay()));
    const lastDay = new Date(
      today.setDate(today.getDate() - today.getDay() + 6)
    );
    return date >= firstDay && date <= lastDay;
  };

  const isThisMonth = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    return (
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const filteredData = useMemo(() => {
    return history.filter((item) => {
      if (filter === "Today") return isToday(item.date);
      if (filter === "This Week") return isThisWeek(item.date);
      if (filter === "This Month") return isThisMonth(item.date);
      return true;
    });
  }, [history, filter]);

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER BIRU */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transaction History</Text>
      </View>

      {/* FILTER TABS */}
      <View style={styles.filterContainer}>
        {["All", "Today", "This Week", "This Month"].map((f) => (
          <TouchableOpacity
            key={f}
            style={[
              styles.filterButton,
              filter === f && styles.filterButtonActive,
            ]}
            onPress={() => setFilter(f as any)}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
              ]}
            >
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* LIST TRANSAKSI */}
      <FlatList
        data={filteredData}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 20 }}
        ListEmptyComponent={
          <Text
            style={{
              textAlign: "center",
              marginTop: 30,
              color: COLORS.textLight,
            }}
          >
            No transactions found for {filter}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            {/* Bagian Kiri: Info */}
            <View style={{ flex: 1 }}>
              <Text style={styles.contactName}>{item.name}</Text>
              <Text style={styles.trxTitle}>{item.title}</Text>
              <Text style={styles.trxDate}>{item.date}</Text>
            </View>

            {/* Bagian Kanan: Nominal & Status */}
            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  marginBottom: 4,
                  color: item.type === "owe" ? COLORS.red : COLORS.green,
                }}
              >
                {item.type === "owe" ? "-" : "+"}Rp{" "}
                {item.amount.toLocaleString("id-ID")}
              </Text>

              {/* Badge Settled (Hanya muncul jika status settled) */}
              {item.status === "settled" && (
                <View style={styles.settledBadge}>
                  <Text style={styles.settledText}>Settled</Text>
                </View>
              )}
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.primary,
    padding: 20,
    paddingTop: 50, // Sesuaikan biar ga ketutupan notch
  },
  headerTitle: { color: COLORS.white, fontSize: 24, fontWeight: "bold" },

  filterContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: COLORS.white,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: COLORS.bg,
  },
  filterButtonActive: { backgroundColor: COLORS.primary },
  filterText: { fontSize: 12, color: "#4B5563", fontWeight: "600" },
  filterTextActive: { color: COLORS.white },

  card: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    elevation: 2, // Shadow untuk Android
    shadowColor: "#000", // Shadow untuk iOS
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  contactName: { fontSize: 16, fontWeight: "bold", color: "#1F2937" },
  trxTitle: { color: "#6B7280", fontSize: 14, marginVertical: 2 },
  trxDate: { color: "#9CA3AF", fontSize: 12 },

  settledBadge: {
    backgroundColor: "#E5E7EB",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  settledText: { fontSize: 10, color: "#374151", fontWeight: "600" },
});
