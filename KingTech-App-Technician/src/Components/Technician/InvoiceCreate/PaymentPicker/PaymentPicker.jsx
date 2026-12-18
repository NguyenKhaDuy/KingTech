import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ORANGE = "#F97316";

export default function PaymentPicker({ value, onChange, options = [] }) {
  const [visible, setVisible] = useState(false);
  const insets = useSafeAreaInsets();

  const selectedOption = useMemo(
    () => options.find((item) => String(item.id) === String(value)),
    [options, value],
  );

  const getPaymentIcon = (name = "") => {
    const text = name.toLowerCase();

    if (text.includes("tiền mặt") || text.includes("cash"))
      return "cash-outline";

    if (
      text.includes("ngân hàng") ||
      text.includes("bank") ||
      text.includes("chuyển khoản")
    )
      return "business-outline";

    if (text.includes("ví") || text.includes("momo") || text.includes("wallet"))
      return "wallet-outline";

    if (text.includes("qr")) return "qr-code-outline";

    if (text.includes("thẻ") || text.includes("card")) return "card-outline";

    return "card-outline";
  };

  const handleSelect = (item) => {
    onChange?.(item.id);
    setVisible(false);
  };

  const renderOption = ({ item }) => {
    const isSelected = String(item.id) === String(value);

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => handleSelect(item)}
        style={[styles.option, isSelected && styles.optionSelected]}
      >
        <View
          style={[styles.optionIcon, isSelected && styles.optionIconSelected]}
        >
          <Ionicons
            name={getPaymentIcon(item.name)}
            size={23}
            color={isSelected ? ORANGE : "#64748B"}
          />
        </View>

        <View style={styles.optionInfo}>
          <Text style={[styles.optionName, isSelected && styles.selectedName]}>
            {item.name}
          </Text>

          <Text style={styles.optionDescription}>
            {isSelected ? "Đang được chọn" : "Chọn phương thức này"}
          </Text>
        </View>

        <View style={[styles.radio, isSelected && styles.radioSelected]}>
          {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View>
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.selectBox}
        onPress={() => setVisible(true)}
      >
        <View style={styles.selectedIcon}>
          <Ionicons
            name={getPaymentIcon(selectedOption?.name)}
            size={23}
            color={ORANGE}
          />
        </View>

        <View style={styles.selectedInfo}>
          <Text style={styles.selectedLabel}>PHƯƠNG THỨC ĐÃ CHỌN</Text>

          <Text style={styles.selectedName} numberOfLines={1}>
            {selectedOption?.name || "Chọn phương thức thanh toán"}
          </Text>
        </View>

        <Ionicons name="chevron-down" size={21} color="#94A3B8" />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalRoot}>
          <Pressable
            style={styles.backdrop}
            onPress={() => setVisible(false)}
          />

          <View
            style={[
              styles.bottomSheet,
              {
                paddingBottom: Math.max(insets.bottom, 18),
                maxHeight: "78%",
              },
            ]}
          >
            <View style={styles.handle} />

            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderIcon}>
                <Ionicons name="wallet-outline" size={23} color={ORANGE} />
              </View>

              <View style={styles.modalHeaderInfo}>
                <Text style={styles.modalTitle}>Phương thức thanh toán</Text>
                <Text style={styles.modalSubtitle}>Chọn hình thức phù hợp</Text>
              </View>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setVisible(false)}
              >
                <Ionicons name="close" size={21} color="#64748B" />
              </TouchableOpacity>
            </View>

            {options.length > 0 ? (
              <FlatList
                data={options}
                keyExtractor={(item) => String(item.id)}
                renderItem={renderOption}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.listContent}
              />
            ) : (
              <View style={styles.emptyBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={40}
                  color="#94A3B8"
                />
                <Text style={styles.emptyText}>
                  Chưa có phương thức thanh toán
                </Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={() => setVisible(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.confirmText}>Hoàn tất</Text>
              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color="#fff"
              />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  selectBox: {
    minHeight: 72,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E8EDF4",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
  },

  selectedIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "#FFF7ED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  selectedInfo: {
    flex: 1,
  },

  selectedLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: "#94A3B8",
    letterSpacing: 0.7,
    marginBottom: 5,
  },

  selectedName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#172033",
  },

  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,23,42,0.45)",
  },

  bottomSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingHorizontal: 19,
    paddingTop: 11,
  },

  handle: {
    width: 42,
    height: 5,
    backgroundColor: "#DCE2EA",
    borderRadius: 5,
    alignSelf: "center",
    marginBottom: 19,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  modalHeaderIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#FFF7ED",
    alignItems: "center",
    justifyContent: "center",
  },

  modalHeaderInfo: {
    flex: 1,
    marginLeft: 11,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#172033",
  },

  modalSubtitle: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
  },

  closeButton: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  listContent: {
    paddingBottom: 8,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E8EDF4",
    marginBottom: 10,
  },

  optionSelected: {
    backgroundColor: "#FFF7ED",
    borderColor: ORANGE,
  },

  optionIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: "#F3F5F8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  optionIconSelected: {
    backgroundColor: "#FFEDD5",
  },

  optionInfo: {
    flex: 1,
  },

  optionName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
  },

  selectedName: {
    color: "#EA580C",
  },

  optionDescription: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
  },

  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
  },

  radioSelected: {
    backgroundColor: ORANGE,
    borderColor: ORANGE,
  },

  emptyBox: {
    alignItems: "center",
    paddingVertical: 30,
  },

  emptyText: {
    color: "#94A3B8",
    fontSize: 13,
    marginTop: 10,
  },

  confirmButton: {
    height: 49,
    borderRadius: 14,
    backgroundColor: ORANGE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
  },

  confirmText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FFFFFF",
  },
});
