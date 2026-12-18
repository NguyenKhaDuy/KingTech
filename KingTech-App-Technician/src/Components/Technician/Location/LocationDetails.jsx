import React from "react";
import { View, Text, TouchableOpacity, Linking, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, styles } from "./locationStyles";

function DetailRow({ icon, label, value, last = false }) {
  return (
    <>
      <View style={styles.detailRow}>
        <View style={styles.detailIcon}>
          <Ionicons name={icon} size={16} color={COLORS.primary} />
        </View>
        <View style={styles.detailInfo}>
          <Text style={styles.detailLabel}>{label}</Text>
          <Text style={styles.detailValue}>{value || "Chưa cập nhật"}</Text>
        </View>
      </View>
      {!last && <View style={styles.detailDivider} />}
    </>
  );
}

export default function LocationDetails({ location }) {
  const openGoogleMaps = async () => {
    if (!location?.name || location.name === "Khu vực chưa cập nhật") {
      Alert.alert("Thiếu địa chỉ", "Khu vực này chưa có thông tin địa chỉ để mở bản đồ.");
      return;
    }

    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.name)}`;

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("Không thể mở bản đồ", "Vui lòng kiểm tra ứng dụng Google Maps trên thiết bị.");
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}>
            <Ionicons name="document-text-outline" size={18} color={COLORS.primary} />
          </View>
          <View>
            <Text style={styles.sectionTitle}>Thông tin khu vực</Text>
            <Text style={styles.sectionSubtitle}>Chi tiết địa bàn đã chọn</Text>
          </View>
        </View>
      </View>

      {!location ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="information-circle-outline" size={30} color="#94A3B8" />
          </View>
          <Text style={styles.emptyTitle}>Chưa chọn khu vực</Text>
          <Text style={styles.emptyDescription}>
            Chọn một địa bàn trong danh sách để xem thông tin chi tiết.
          </Text>
        </View>
      ) : (
        <>
          <DetailRow icon="navigate-outline" label="PHƯỜNG / XÃ" value={location.ward} />
          <DetailRow icon="business-outline" label="QUẬN / HUYỆN" value={location.district} />
          <DetailRow icon="map-outline" label="TỈNH / THÀNH PHỐ" value={location.conscious} />
          <DetailRow
            icon="calendar-outline"
            label="NGÀY TẠO"
            value={location.created_at || location.createdAt}
            last
          />

          <TouchableOpacity
            style={styles.mapButton}
            onPress={openGoogleMaps}
            activeOpacity={0.8}
          >
            <Ionicons name="map-outline" size={17} color={COLORS.primaryDark} />
            <Text style={styles.mapButtonText}>Mở địa chỉ trên Google Maps</Text>
            <Ionicons name="open-outline" size={15} color={COLORS.primaryDark} />
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}
