import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletTransactionStyles";
import {
  C,
  typeMeta,
  statusMeta,
  dateLabel,
  formatMoney,
} from "./walletTransactionUtils";
export default function TransactionItem({ item, onPress }) {
  const type = typeMeta(item.type),
    status = statusMeta(item.status);
  const sign =
    type.incoming === true ? "+" : type.incoming === false ? "−" : "";
  const amountColor =
    type.incoming === true
      ? C.green
      : type.incoming === false
        ? C.dark
        : C.orange;
  return (
    <TouchableOpacity
      style={s.transaction}
      activeOpacity={0.8}
      onPress={() => onPress(item)}
    >
      <View
        style={[
          s.transactionIcon,
          { backgroundColor: type.incoming === true ? "#E8F8EF" : "#FFF0E5" },
        ]}
      >
        <Ionicons
          name={type.icon}
          size={24}
          color={type.incoming === true ? C.green : C.orange}
        />
      </View>
      <View style={s.transactionMain}>
        <Text style={s.transactionTitle} numberOfLines={1}>
          {type.label}
        </Text>
        <Text style={s.transactionDate}>{dateLabel(item.createdAt)}</Text>
        <View style={[s.statusPill, { backgroundColor: status.bg }]}>
          <Text style={[s.statusText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
      </View>
      <View style={s.amountCol}>
        <Text style={[s.amount, { color: amountColor }]}>
          {sign}
          {formatMoney(Math.abs(Number(item.amount ?? 0)))}
        </Text>
        <Ionicons
          name="chevron-forward"
          size={16}
          color="#A3ADBA"
          style={{ marginTop: 6 }}
        />
      </View>
    </TouchableOpacity>
  );
}
