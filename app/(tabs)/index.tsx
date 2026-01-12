import { FontAwesome } from "@expo/vector-icons";
import { Link, Stack } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Platform, // ✅ 1. Tambahkan Platform di sini
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useTransactions } from "../../context/TransactionContext";

// --- WARNA TEMA ---
const COLORS = {
  primary: "#2563EB",
  red: "#EF4444",
  green: "#10B981",
  bg: "#F9FAFB",
  white: "#FFFFFF",
  text: "#1F2937",
  textLight: "#6B7280",
  pendingBg: "#FEF3C7",
  pendingText: "#D97706",
};

// --- KOMPONEN FILTER TABS ---
const FilterTabs = ({
  filter,
  setFilter,
}: {
  filter: string;
  setFilter: (f: any) => void;
}) => (
  <View style={styles.filterContainer}>
    {["All", "Today", "This Week", "This Month"].map((f) => (
      <TouchableOpacity
        key={f}
        style={[styles.filterButton, filter === f && styles.filterButtonActive]}
        onPress={() => setFilter(f)}
      >
        <Text
          style={[styles.filterText, filter === f && styles.filterTextActive]}
        >
          {f}
        </Text>
      </TouchableOpacity>
    ))}
  </View>
);

export default function DashboardScreen() {
  const {
    history = [],
    contacts = [],
    deleteTransaction,
    markAsPaid,
  } = useTransactions();

  const [filter, setFilter] = useState<
    "All" | "Today" | "This Week" | "This Month"
  >("All");

  const totalPay = contacts.reduce(
    (acc: number, curr: any) =>
      curr.balance < 0 ? acc + Math.abs(curr.balance) : acc,
    0
  );
  const totalReceive = contacts.reduce(
    (acc: number, curr: any) => (curr.balance > 0 ? acc + curr.balance : acc),
    0
  );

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
    return history.filter((item: any) => {
      if (filter === "Today") return isToday(item.date);
      if (filter === "This Week") return isThisWeek(item.date);
      if (filter === "This Month") return isThisMonth(item.date);
      return true;
    });
  }, [history, filter]);

  // ✅ 2. Fungsi konfirmasi hapus (Support Web & Native)
  const confirmDelete = (id: string) => {
    if (Platform.OS === "web") {
      // Logika khusus Web menggunakan window.confirm
      const confirm = window.confirm(
        "Apakah Anda yakin ingin menghapus transaksi ini?"
      );
      if (confirm) {
        deleteTransaction(id);
      }
    } else {
      // Logika untuk HP (Android/iOS) menggunakan Alert.alert
      Alert.alert(
        "Hapus Transaksi",
        "Apakah Anda yakin ingin menghapus transaksi ini?",
        [
          { text: "Batal", style: "cancel" },
          {
            text: "Hapus",
            style: "destructive",
            onPress: () => deleteTransaction(id),
          },
        ]
      );
    }
  };

  // --- RENDER ITEM TRANSAKSI ---
  const renderTransactionItem = ({ item }: { item: any }) => {
    const isSettled = item.status === "settled";

    return (
      <View style={styles.card}>
        {/* BAGIAN ATAS: Info & Nominal */}
        <View style={styles.cardTopRow}>
          {/* Kiri: Info */}
          <View style={{ flex: 1 }}>
            <Text style={styles.contactName}>{item.name}</Text>
            <Text style={styles.trxTitle}>{item.title}</Text>
            <Text style={styles.trxDate}>{item.date}</Text>
          </View>

          {/* Kanan: Nominal & Badge Status */}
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
              {(item.amount || 0).toLocaleString("id-ID")}
            </Text>

            {/* Badge Status */}
            <View
              style={[
                styles.badge,
                isSettled ? styles.settledBadge : styles.pendingBadge,
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  isSettled ? styles.settledText : styles.pendingText,
                ]}
              >
                {isSettled ? "Settled" : "Pending"}
              </Text>
            </View>
          </View>
        </View>

        {/* BAGIAN BAWAH: Tombol Aksi (Hanya muncul jika BELUM LUNAS) */}
        {!isSettled && (
          <View style={styles.cardActions}>
            {/* Tombol Mark as Paid */}
            <TouchableOpacity
              style={styles.markPaidButton}
              onPress={() => markAsPaid(item.id)}
            >
              <Text style={styles.markPaidButtonText}>Mark as Paid</Text>
            </TouchableOpacity>

            {/* Tombol Delete */}
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => confirmDelete(item.id)}
            >
              <FontAwesome name="trash" size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Manajer Utang</Text>
        <Text style={styles.headerSubtitle}>Lacak utang dan piutang Anda</Text>
      </View>

      <View style={styles.container}>
        <View style={styles.summarySection}>
          <View style={styles.summaryCardContainer}>
            <View style={[styles.summaryCard, styles.payCard]}>
              <Text style={styles.summaryCardTitle}>Anda Bayar</Text>
              <Text style={styles.summaryCardAmount}>
                Rp {totalPay.toLocaleString("id-ID")}
              </Text>
            </View>
            <View style={[styles.summaryCard, styles.receiveCard]}>
              <Text style={styles.summaryCardTitle}>Anda Terima</Text>
              <Text style={styles.summaryCardAmount}>
                Rp {totalReceive.toLocaleString("id-ID")}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.recentContactsTitle}>Riwayat Transaksi</Text>
        </View>

        <FilterTabs filter={filter} setFilter={setFilter} />

        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id}
          renderItem={renderTransactionItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text
              style={{
                textAlign: "center",
                marginTop: 30,
                color: COLORS.textLight,
              }}
            >
              Tidak ada transaksi untuk {filter}
            </Text>
          }
        />
      </View>

      <Link href="/addTransaction" asChild>
        <TouchableOpacity style={styles.fab} activeOpacity={0.7}>
          <FontAwesome name="plus" size={24} color="white" />
        </TouchableOpacity>
      </Link>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.bg },
  container: { flex: 1 },

  // --- HEADER & SUMMARY ---
  headerContainer: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 24,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 4,
    zIndex: 10,
  },
  headerTitle: { fontSize: 22, fontWeight: "700", color: COLORS.white },
  headerSubtitle: { fontSize: 14, color: "#E0E7FF", marginTop: 4 },
  summarySection: { paddingHorizontal: 20, marginTop: 20 },
  summaryCardContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 18,
    paddingHorizontal: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  payCard: { backgroundColor: COLORS.red },
  receiveCard: { backgroundColor: COLORS.green },
  summaryCardTitle: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 13,
    marginBottom: 4,
  },
  summaryCardAmount: { color: COLORS.white, fontSize: 20, fontWeight: "700" },
  sectionHeader: { paddingHorizontal: 20, marginTop: 24, marginBottom: 8 },
  recentContactsTitle: { fontSize: 18, fontWeight: "700", color: COLORS.text },

  // --- FILTER TABS ---
  filterContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 10,
    gap: 8,
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#E5E7EB",
  },
  filterButtonActive: { backgroundColor: COLORS.primary },
  filterText: { fontSize: 12, fontWeight: "600", color: COLORS.textLight },
  filterTextActive: { color: COLORS.white },

  // --- LIST TRANSAKSI ---
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },
  card: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    flexDirection: "column",
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  contactName: { fontSize: 16, fontWeight: "700", color: COLORS.text },
  trxTitle: { color: COLORS.textLight, fontSize: 14, marginTop: 2 },
  trxDate: { color: "#9CA3AF", fontSize: 12, marginTop: 4 },

  // Styles untuk Badge
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
  },
  badgeText: { fontSize: 10, fontWeight: "600" },
  settledBadge: { backgroundColor: "#F3F4F6" },
  settledText: { color: COLORS.textLight },
  pendingBadge: { backgroundColor: COLORS.pendingBg },
  pendingText: { color: COLORS.pendingText },

  // Styles untuk Tombol Aksi
  cardActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 16,
  },
  markPaidButton: {
    flex: 1,
    backgroundColor: COLORS.green,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  markPaidButtonText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: 14,
  },
  deleteButton: {
    backgroundColor: COLORS.red,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },

  // --- FAB ---
  fab: {
    position: "absolute",
    bottom: 30,
    right: 24,
    backgroundColor: COLORS.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
