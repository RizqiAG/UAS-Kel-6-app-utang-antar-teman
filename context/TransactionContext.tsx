import React, { createContext, ReactNode, useContext, useState } from "react";

// Tipe Data
export interface Transaction {
  id: string;
  name: string;
  title: string;
  amount: number;
  date: string;
  type: "owe" | "lend";
  status: "settled" | "pending";
}

interface TransactionContextType {
  contacts: any[];
  history: Transaction[];
  addTransaction: (tx: any) => void;
  deleteTransaction: (id: string) => void; // ✅ WAJIB ADA
  markAsPaid: (id: string) => void; // ✅ WAJIB ADA
}

const TransactionContext = createContext<TransactionContextType | null>(null);

export const TransactionProvider = ({ children }: { children: ReactNode }) => {
  // Data Dummy Awal
  const [contacts, setContacts] = useState([
    { id: "1", name: "Rizal", balance: -50000 },
    { id: "2", name: "Sarah", balance: 75000 },
  ]);

  const [history, setHistory] = useState<Transaction[]>([
    {
      id: "h1",
      name: "Rizal",
      title: "Lunch",
      amount: 50000,
      type: "owe",
      date: "2025-11-13",
      status: "settled",
    },
    {
      id: "h2",
      name: "Sarah",
      title: "Movie tickets",
      amount: 75000,
      type: "lend",
      date: "2025-11-12",
      status: "pending",
    },
    {
      id: "h3",
      name: "Ahmad",
      title: "Coffee",
      amount: 30000,
      type: "owe",
      date: "2025-11-11",
      status: "pending",
    },
  ]);

  const addTransaction = (newTrx: any) => {
    const { name, amount, type, description } = newTrx;
    const amountNum = parseInt(amount) || 0;
    const dateNow = new Date().toISOString().split("T")[0];
    const newHistoryItem: Transaction = {
      id: Date.now().toString(),
      name,
      title: description || "",
      amount: amountNum,
      type,
      date: dateNow,
      status: "pending",
    };
    setHistory([newHistoryItem, ...history]);
  };

  // ✅ FUNGSI HAPUS
  const deleteTransaction = (id: string) => {
    console.log("Menghapus ID:", id); // Cek di console apakah fungsi dipanggil
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  // ✅ FUNGSI TANDAI LUNAS
  const markAsPaid = (id: string) => {
    console.log("Melunasi ID:", id); // Cek di console
    setHistory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "settled" } : item
      )
    );
  };

  return (
    <TransactionContext.Provider
      value={{
        contacts,
        history,
        addTransaction,
        deleteTransaction, // ✅ Pastikan ini ada
        markAsPaid, // ✅ Pastikan ini ada
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

export const useTransactions = () => {
  const context = useContext(TransactionContext);
  if (!context)
    throw new Error(
      "useTransactions must be used within a TransactionProvider"
    );
  return context;
};
