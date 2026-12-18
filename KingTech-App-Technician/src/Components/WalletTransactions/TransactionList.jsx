import React from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletTransactionStyles";
import { C } from "./walletTransactionUtils";
import TransactionItem from "./TransactionItem";
export default function TransactionList({
  items,
  loading,
  error,
  refreshing,
  onRefresh,
  onRetry,
  onSelect,
}) {
  if (loading)
    return (
      <View style={s.center}>
        <ActivityIndicator size="large" color={C.orange} />
        <Text style={s.muted}>Đang tải giao dịch...</Text>
      </View>
    );
  if (error)
    return (
      <View style={s.center}>
        <Ionicons name="alert-circle-outline" size={43} color={C.red} />
        <Text style={s.error}>{error}</Text>
        <TouchableOpacity style={s.retry} onPress={onRetry}>
          <Text style={s.retryText}>Thử lại</Text>
        </TouchableOpacity>
      </View>
    );
  return (
    <FlatList
      data={items}
      keyExtractor={(item, index) => String(item.id ?? index)}
      renderItem={({ item }) => (
        <TransactionItem item={item} onPress={onSelect} />
      )}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 12, flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[C.orange]}
          tintColor={C.orange}
        />
      }
      ListEmptyComponent={
        <View style={s.center}>
          <Ionicons name="receipt-outline" size={48} color="#B8C2CF" />
          <Text style={s.emptyTitle}>Chưa có giao dịch</Text>
          <Text style={s.muted}>Không có giao dịch phù hợp với bộ lọc.</Text>
        </View>
      }
    />
  );
}
