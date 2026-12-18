import React from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./styles";
export default function DebtSummary({
  profile,
  debt,
  formatCurrency,
  openPaymentDebt,
}) {
  return (
    <ScrollView
      style={styles.content}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.debtCard}>
        <View style={styles.debtHeader}>
          <View style={styles.debtIcon}>
            <Ionicons name="wallet-outline" size={23} color="#FFFFFF" />
          </View>
          <Text style={styles.debtTitle}>Tổng công nợ hiện tại</Text>
        </View>
        <Text style={styles.debtAmount}>{formatCurrency(debt)}</Text>
        <View style={styles.debtDivider} />
        <View style={styles.debtFooter}>
          <View>
            <Text style={styles.debtFooterLabel}>Trạng thái</Text>
            <Text style={styles.debtStatus}>
              {debt > 0 ? "Chưa thanh toán" : "Đã thanh toán"}
            </Text>
          </View>
          <View style={styles.statusBadge}>
            <Ionicons
              name={
                debt > 0 ? "alert-circle-outline" : "checkmark-circle-outline"
              }
              size={15}
              color={debt > 0 ? "#DC2626" : "#16A34A"}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color: debt > 0 ? "#DC2626" : "#16A34A",
                },
              ]}
            >
              {debt > 0 ? "Còn nợ" : "Hoàn tất"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.technicianCard}>
        <View style={styles.technicianIcon}>
          <Ionicons name="person" size={25} color="#FF6600" />
        </View>
        <View style={styles.technicianInfo}>
          <Text style={styles.technicianName}>
            {profile?.full_name || "Kỹ thuật viên"}
          </Text>
          <Text style={styles.technicianEmail}>
            {profile?.email || "Chưa có email"}
          </Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.sectionTitle}>Thông tin thanh toán</Text>
        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Ionicons name="person-outline" size={19} color="#FF6600" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Người thanh toán</Text>
            <Text style={styles.infoValue}>{profile?.full_name || "---"}</Text>
          </View>
        </View>
        <View style={styles.infoRow}>
          <View style={styles.infoIcon}>
            <Ionicons name="mail-outline" size={19} color="#FF6600" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{profile?.email || "---"}</Text>
          </View>
        </View>
        <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
          <View style={styles.infoIcon}>
            <Ionicons name="call-outline" size={19} color="#FF6600" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Số điện thoại</Text>
            <Text style={styles.infoValue}>
              {profile?.phone_number || "---"}
            </Text>
          </View>
        </View>
      </View>

      {debt > 0 ? (
        <TouchableOpacity
          style={styles.paymentButton}
          onPress={openPaymentDebt}
          activeOpacity={0.85}
        >
          <View style={styles.paymentButtonIcon}>
            <Ionicons name="card-outline" size={21} color="#FFFFFF" />
          </View>
          <Text style={styles.paymentButtonText}>Thanh toán công nợ</Text>
          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      ) : (
        <View style={styles.paidCard}>
          <Ionicons name="checkmark-circle" size={25} color="#16A34A" />
          <Text style={styles.paidText}>
            Bạn không có khoản công nợ nào cần thanh toán.
          </Text>
        </View>
      )}

      <View style={styles.noteCard}>
        <Ionicons name="information-circle-outline" size={21} color="#D97706" />
        <Text style={styles.noteText}>
          Bạn có thể thanh toán toàn bộ hoặc một phần công nợ. Số tiền thanh
          toán không được vượt quá tổng công nợ hiện tại.
        </Text>
      </View>
    </ScrollView>
  );
}
