import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./skillStyles";

export default function TechnicianSkillList({
  skills = [],
  selected,
  loading,
  onSelect,
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionHeadingIcon}>
            <Ionicons name="layers-outline" size={18} color="#F97316" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Kỹ năng của tôi</Text>
            <Text style={styles.sectionSubtitle}>
              Chọn một kỹ năng để thao tác
            </Text>
          </View>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{skills.length}</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="small" color="#F97316" />
          <Text style={styles.emptyText}>Đang tải danh sách kỹ năng...</Text>
        </View>
      ) : skills.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons name="construct-outline" size={28} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyTitle}>Chưa có kỹ năng nào</Text>
          <Text style={styles.emptyText}>
            Thêm kỹ năng để hoàn thiện hồ sơ chuyên môn của bạn.
          </Text>
        </View>
      ) : (
        <View style={styles.skillList}>
          {skills.map((item) => {
            const isSelected = String(selected) === String(item.id);
            return (
              <TouchableOpacity
                key={String(item.id)}
                activeOpacity={0.78}
                style={[
                  styles.skillItem,
                  isSelected && styles.selectedSkill,
                ]}
                onPress={() => onSelect(item.id)}
              >
                <View
                  style={[
                    styles.skillIcon,
                    isSelected && styles.skillIconSelected,
                  ]}
                >
                  <Ionicons
                    name="construct-outline"
                    size={17}
                    color={isSelected ? "#FFFFFF" : "#F97316"}
                  />
                </View>

                <Text
                  style={[
                    styles.skillText,
                    isSelected && styles.selectedSkillText,
                  ]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>

                <View style={styles.skillTrailing}>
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
