import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, styles } from "./locationStyles";
import { isSameLocation } from "./locationUtils";

export default function TechLocationList({
  locations = [],
  selectedLocation,
  loading,
  deletingId,
  onSelect,
  onDelete,
  onAdd,
}) {
  return (
    <View style={styles.card}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionIcon}>
            <Ionicons name="navigate-outline" size={18} color={COLORS.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Danh sách khu vực</Text>
            <Text style={styles.sectionSubtitle}>
              Địa bàn bạn có thể tiếp nhận yêu cầu
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.addButton} onPress={onAdd} activeOpacity={0.8}>
          <Ionicons name="add" size={17} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Thêm</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.emptyState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.emptyDescription}>Đang tải danh sách khu vực...</Text>
        </View>
      ) : locations.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="location-outline" size={31} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>Bạn chưa đăng ký khu vực nào</Text>
          <Text style={styles.emptyDescription}>
            Thêm địa bàn hoạt động để khách hàng có thể tìm thấy bạn khi cần sửa chữa.
          </Text>
          <TouchableOpacity style={styles.emptyAdd} onPress={onAdd} activeOpacity={0.8}>
            <Ionicons name="add" size={17} color="#FFFFFF" />
            <Text style={styles.emptyAddText}>Thêm khu vực ngay</Text>
          </TouchableOpacity>
        </View>
      ) : (
        locations.map((item) => {
          const selected = isSameLocation(selectedLocation?.id, item.id);
          const deleting = isSameLocation(deletingId, item.id);

          return (
            <TouchableOpacity
              key={String(item.id)}
              activeOpacity={0.82}
              onPress={() => onSelect(item)}
              style={[styles.locationRow, selected && styles.locationRowSelected]}
            >
              <View style={[styles.locationIcon, selected && styles.locationIconSelected]}>
                <Ionicons
                  name="location"
                  size={19}
                  color={selected ? COLORS.primaryDark : COLORS.subText}
                />
              </View>

              <View style={styles.locationInfo}>
                <Text style={styles.locationName} numberOfLines={2}>
                  {item.ward || "Chưa cập nhật phường/xã"}
                </Text>
                <Text style={styles.locationAddress} numberOfLines={2}>
                  {[item.district, item.conscious].filter(Boolean).join(", ") || "Chưa có địa chỉ đầy đủ"}
                </Text>
                <View style={styles.locationTag}>
                  <View style={styles.locationDot} />
                  <Text style={styles.locationTagText}>Đang hoạt động</Text>
                </View>
              </View>

              <View style={styles.rowActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => onSelect(item)}
                  activeOpacity={0.75}
                >
                  <Ionicons name="eye-outline" size={17} color={COLORS.primaryDark} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => onDelete(item)}
                  disabled={loading}
                  activeOpacity={0.75}
                >
                  {deleting ? (
                    <ActivityIndicator size="small" color={COLORS.danger} />
                  ) : (
                    <Ionicons name="trash-outline" size={16} color={COLORS.danger} />
                  )}
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          );
        })
      )}
    </View>
  );
}
