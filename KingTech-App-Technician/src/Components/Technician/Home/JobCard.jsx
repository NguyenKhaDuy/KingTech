
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import {
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

const COLORS = {
  primary: "#FF6B00",
  primaryLight: "#FFF2E8",
  text: "#202938",
  secondary: "#9299A6",
  border: "#EEF0F4",
  white: "#FFFFFF",
};

const getStatusStyle = (type) => {
  switch (type) {
    case "processing":
      return {
        background: "#EAF2FF",
        color: "#2878E8",
        icon: "sync",
      };

    case "completed":
      return {
        background: "#E7F8EF",
        color: "#16A36A",
        icon: "check-circle",
      };

    case "cancel":
      return {
        background: "#FEECEC",
        color: "#E54848",
        icon: "close-circle",
      };

    default:
      return {
        background: "#FFF4E5",
        color: "#E99A18",
        icon: "clock-outline",
      };
  }
};

export default function JobCard({ item, onPress }) {
  const status = getStatusStyle(item?.statusType);

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={styles.card}
      onPress={() => onPress?.(item)}
    >
      <View style={styles.header}>
        <View style={styles.codeContainer}>
          <View style={styles.codeIcon}>
            <Ionicons
              name="briefcase-outline"
              size={18}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.codeTextContainer}>
            <Text style={styles.codeLabel}>Mã đơn hàng</Text>

            <Text
              style={styles.jobCode}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {item?.code || "Chưa có mã đơn"}
            </Text>
          </View>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: status.background },
          ]}
        >
          <MaterialCommunityIcons
            name={status.icon}
            size={14}
            color={status.color}
          />

          <Text
            style={[
              styles.statusText,
              { color: status.color },
            ]}
            numberOfLines={1}
          >
            {item?.status || "Chờ xử lý"}
          </Text>
        </View>
      </View>

      <View style={styles.customerSection}>
        <Text
          style={styles.customerName}
          numberOfLines={1}
        >
          {item?.customer || "Khách hàng"}
        </Text>

        <Text
          style={styles.serviceName}
          numberOfLines={2}
        >
          {item?.service || "Chưa xác định dịch vụ"}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.infoRow}>
        <View style={styles.infoIcon}>
          <Ionicons
            name="location-outline"
            size={17}
            color={COLORS.secondary}
          />
        </View>

        <Text
          style={styles.infoText}
          numberOfLines={2}
        >
          {item?.address || "Chưa có địa chỉ"}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoIcon}>
          <Ionicons
            name="calendar-outline"
            size={17}
            color={COLORS.secondary}
          />
        </View>

        <Text style={styles.infoText}>
          {item?.date || "Chưa có ngày"}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <View style={styles.infoIcon}>
          <Ionicons
            name="time-outline"
            size={17}
            color={COLORS.secondary}
          />
        </View>

        <Text style={styles.infoText}>
          {item?.time || "Chưa có giờ"}
        </Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.detailText}>
          Xem chi tiết
        </Text>

        <View style={styles.detailButton}>
          <Ionicons
            name="arrow-forward"
            size={17}
            color={COLORS.white}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,

    borderWidth: 1,
    borderColor: "#F0F1F4",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },

  // HEADER
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    minWidth: 0,
  },

  // CODE
  codeContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
    marginRight: 8,
  },

  codeIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 9,
    flexShrink: 0,
  },

  codeTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  codeLabel: {
    fontSize: 10,
    color: COLORS.secondary,
    marginBottom: 3,
    fontWeight: "500",
  },

  jobCode: {
    fontSize: 11,
    color: "#7B8493",
    fontWeight: "700",
    flexShrink: 1,
  },

  // STATUS
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderRadius: 10,
    flexShrink: 0,
    maxWidth: 125,
    gap: 4,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
    flexShrink: 1,
  },

  // CUSTOMER
  customerSection: {
    marginBottom: 12,
  },

  customerName: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
  },

  serviceName: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: "600",
    marginTop: 5,
  },

  // DIVIDER
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: 12,
  },

  // INFORMATION
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    width: "100%",
  },

  infoIcon: {
    width: 25,
    alignItems: "flex-start",
    flexShrink: 0,
  },

  infoText: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
    color: "#8992A2",
    lineHeight: 20,
    fontWeight: "500",
  },

  // FOOTER
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 10,
  },

  detailText: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
    marginRight: 9,
  },

  detailButton: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
});
