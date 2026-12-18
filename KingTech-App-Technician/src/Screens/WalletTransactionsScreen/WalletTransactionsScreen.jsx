import React, { useCallback, useMemo, useState } from "react";
import { View, Text, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { getWalletTransactions } from "../../Components/WalletTransactions/walletTransactionApi";
import { s } from "../../Components/WalletTransactions/walletTransactionStyles";
import {
  C,
  timestamp,
  typeMeta,
  errorText,
} from "../../Components/WalletTransactions/walletTransactionUtils";
import TransactionHeader from "../../Components/WalletTransactions/TransactionHeader";
import TransactionFilters from "../../Components/WalletTransactions/TransactionFilters";
import TransactionList from "../../Components/WalletTransactions/TransactionList";
import TransactionDetailModal from "../../Components/WalletTransactions/TransactionDetailModal";
export default function WalletTransactionsScreen({ navigation, route }) {
  const walletId = route?.params?.walletId ?? route?.params?.idWallet;
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selected, setSelected] = useState(null);
  const fetchTransactions = useCallback(
    async (showLoader = false) => {
      if (!walletId) {
        setError("Không xác định được ID ví.");
        setLoading(false);
        setRefreshing(false);
        return;
      }
      if (showLoader) setLoading(true);
      setError("");
      try {
        const items = await getWalletTransactions(walletId);
        setTransactions(
          [...items].sort(
            (a, b) => timestamp(b.createdAt) - timestamp(a.createdAt),
          ),
        );
      } catch (e) {
        setTransactions([]);
        setError(errorText(e));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [walletId],
  );
  useFocusEffect(
    useCallback(() => {
      fetchTransactions(true);
    }, [fetchTransactions]),
  );
  const onRefresh = () => {
    setRefreshing(true);
    fetchTransactions(false);
  };
  const filtered = useMemo(
    () =>
      transactions.filter((item) => {
        const meta = typeMeta(item.type);
        if (filter === "IN" && meta.incoming !== true) return false;
        if (filter === "OUT" && meta.incoming !== false) return false;
        if (
          statusFilter !== "ALL" &&
          String(item.status ?? "").toUpperCase() !== statusFilter
        )
          return false;
        const q = search.trim().toLowerCase();
        return (
          !q ||
          `${item.id ?? ""} ${item.type ?? ""} ${meta.label} ${item.amount ?? ""}`
            .toLowerCase()
            .includes(q)
        );
      }),
    [transactions, filter, statusFilter, search],
  );
  const statuses = useMemo(
    () => [
      ...new Set(
        transactions
          .map((x) => String(x.status ?? "").toUpperCase())
          .filter(Boolean),
      ),
    ],
    [transactions],
  );
  return (
    <SafeAreaView style={s.safe} edges={["top", "bottom", "left", "right"]}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <TransactionHeader
        navigation={navigation}
        onReload={() => fetchTransactions(true)}
      />
      <View style={s.content}>
        <TransactionFilters
          search={search}
          setSearch={setSearch}
          filter={filter}
          setFilter={setFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          statuses={statuses}
        />
        <View style={s.listHeading}>
          <Text style={s.listTitle}>Giao dịch của bạn</Text>
          <Text style={s.count}>{filtered.length} giao dịch</Text>
        </View>
        <TransactionList
          items={filtered}
          loading={loading}
          error={error}
          refreshing={refreshing}
          onRefresh={onRefresh}
          onRetry={() => fetchTransactions(true)}
          onSelect={setSelected}
        />
      </View>
      <TransactionDetailModal
        selected={selected}
        onClose={() => setSelected(null)}
      />
    </SafeAreaView>
  );
}
