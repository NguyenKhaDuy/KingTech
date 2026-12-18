import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./serviceStyles";

export default function TechnicianServiceList({
  services = [],
  selected,
  loading,
  onSelect,
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionHeadingIcon}>
            <Ionicons name="albums-outline" size={18} color="#F97316" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Dịch vụ của tôi</Text>
            <Text style={styles.sectionSubtitle}>
              Chọn dịch vụ để xem hoặc gỡ khỏi hồ sơ
            </Text>
          </View>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{services.length}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="small" color="#F97316" />
          <Text style={styles.emptyText}>Đang tải danh sách dịch vụ...</Text>
        </View>
      ) : services.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons name="briefcase-outline" size={28} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyTitle}>Chưa đăng ký dịch vụ</Text>
          <Text style={styles.emptyText}>
            Hãy thêm dịch vụ mà bạn có thể cung cấp cho khách hàng.
          </Text>
        </View>
      ) : (
        <View style={styles.serviceList}>
          {services.map((item) => {
            const isSelected = String(selected) === String(item.id);
            return (
              <TouchableOpacity
                key={String(item.id)}
                activeOpacity={0.78}
                style={[
                  styles.serviceItem,
                  isSelected && styles.selectedService,
                ]}
                onPress={() => onSelect(item.id)}
              >
                <View
                  style={[
                    styles.serviceIcon,
                    isSelected && styles.serviceIconSelected,
                  ]}
                >
                  <Ionicons
                    name="briefcase-outline"
                    size={17}
                    color={isSelected ? "#FFFFFF" : "#F97316"}
                  />
                </View>

                <Text
                  style={[
                    styles.serviceText,
                    isSelected && styles.selectedServiceText,
                  ]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>

                <View style={styles.serviceTrailing}>
                  {isSelected ? (
                    <Ionicons
                      name="checkmark-circle"
                      size={19}
                      color="#F97316"
                    />
                  ) : (
                    <Ionicons
                      name="chevron-forward"
                      size={17}
                      color="#CBD5E1"
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}
