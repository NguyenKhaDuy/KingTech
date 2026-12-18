import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletTransactionStyles";
import {
  C,
  typeMeta,
  statusMeta,
  dateLabel,
  formatMoney,
} from "./walletTransactionUtils";
export default function TransactionDetailModal({ selected, onClose }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={selected != null}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={s.modalOverlay}>
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
        {selected != null ? (
          <View
            style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}
          >
            <View style={s.handle} />
            <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
              <View style={s.sheetTop}>
                <Text style={s.sheetTitle}>Chi tiết giao dịch</Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close-circle" size={26} color="#A1AAB8" />
                </TouchableOpacity>
              </View>
              <View style={s.sheetAmount}>
                <Ionicons
                  name={typeMeta(selected.type).icon}
                  size={32}
                  color={C.orange}
                />
                <Text style={s.sheetAmountText}>
                  {formatMoney(selected.amount)}
                </Text>
                <Text style={s.muted}>{typeMeta(selected.type).label}</Text>
              </View>
              {[
                ["Trạng thái", statusMeta(selected.status).label],
                ["Loại giao dịch", typeMeta(selected.type).label],
                ["Thời gian", dateLabel(selected.createdAt)],
                ["Mã giao dịch", String(selected.id ?? "—")],
              ].map(([label, value]) => (
                <View style={s.detailRow} key={label}>
                  <Text style={s.detailLabel}>{label}</Text>
                  <Text selectable style={s.detailValue}>
                    {value}
                  </Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity style={s.closeButton} onPress={onClose}>
              <Text style={s.closeText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}
