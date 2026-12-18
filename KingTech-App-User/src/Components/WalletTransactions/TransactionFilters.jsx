import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { s } from "./walletTransactionStyles";
import { C, FILTERS, statusMeta } from "./walletTransactionUtils";

export default function TransactionFilters({
  search,
  setSearch,
  filter,
  setFilter,
  statusFilter,
  setStatusFilter,
  statuses = [],
}) {
  const statusItems = [
    { id: "ALL", label: "Mọi trạng thái" },
    ...statuses
      .filter((status) => status !== "ALL")
      .map((status) => ({
        id: status,
        label: statusMeta(status).label,
      })),
  ];

  return (
    <View style={s.filterContainer}>
      <View style={s.searchBox}>
        <Ionicons name="search-outline" size={20} color={C.gray} />

        <TextInput
          style={s.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Tìm theo mã, loại giao dịch..."
          placeholderTextColor="#64748B"
          autoCorrect={false}
          returnKeyType="search"
          underlineColorAndroid="transparent"
        />

        {!!search && (
          <TouchableOpacity
            onPress={() => setSearch("")}
            style={s.clearSearch}
            activeOpacity={0.7}
          >
            <Ionicons name="close-circle" size={19} color={C.gray} />
          </TouchableOpacity>
        )}
      </View>

      <View style={s.tabs}>
        {FILTERS.map((item) => {
          const active = filter === item.id;

          return (
            <TouchableOpacity
              key={item.id}
              style={[s.tab, active && s.activeTab]}
              onPress={() => setFilter(item.id)}
              activeOpacity={0.8}
            >
              <Text
                numberOfLines={1}
                style={[s.tabText, active && s.activeTabText]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {statuses.length > 0 && (
        <View style={s.statusContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={s.statusScroll}
            contentContainerStyle={s.statusFilters}
          >
            {statusItems.map((item) => {
              const active = statusFilter === item.id;

              return (
                <TouchableOpacity
                  key={item.id}
                  style={[s.filterChip, active && s.filterChipActive]}
                  onPress={() => setStatusFilter(item.id)}
                  activeOpacity={0.8}
                >
                  {active && (
                    <Ionicons name="checkmark" size={15} color="#C2410C" />
                  )}

                  <Text
                    numberOfLines={1}
                    style={[s.filterChipText, active && s.filterChipTextActive]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}
    </View>
  );
}
