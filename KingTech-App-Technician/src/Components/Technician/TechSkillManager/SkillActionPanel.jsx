import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./skillStyles";

export default function SkillActionPanel({
  selectedSkill,
  totalSkills,
  loading,
  onOpenModal,
  onAdd,
  onDelete,
  isRegistered = false,
}) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionHeading}>
          <View style={styles.sectionHeadingIcon}>
            <Ionicons name="options-outline" size={18} color="#F97316" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.sectionTitle}>Cập nhật kỹ năng</Text>
            <Text style={styles.sectionSubtitle}>
              Thêm hoặc gỡ kỹ năng khỏi hồ sơ
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.selectedBox}>
        <View style={styles.selectedIcon}>
          <Ionicons name="construct" size={21} color="#F97316" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.selectedLabel}>KỸ NĂNG ĐANG CHỌN</Text>
          <Text style={styles.selectedText} numberOfLines={2}>
            {selectedSkill?.name || "Chưa chọn kỹ năng"}
          </Text>
        </View>
        {selectedSkill && (
          <View style={styles.selectedCheck}>
            <Ionicons name="checkmark" size={15} color="#FFFFFF" />
          </View>
        )}
      </View>

      <Text style={styles.inputLabel}>Danh mục kỹ năng</Text>
      <TouchableOpacity
        activeOpacity={0.78}
        style={styles.customSelect}
        onPress={onOpenModal}
        disabled={loading}
      >
        <View style={styles.customSelectLeft}>
          <View style={styles.customSelectIcon}>
            <Ionicons name="grid-outline" size={19} color="#F97316" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={[
                styles.customSelectText,
                !selectedSkill && styles.placeholderText,
              ]}
              numberOfLines={1}
            >
              {selectedSkill?.name || "Chọn kỹ năng muốn quản lý"}
            </Text>
            <Text style={styles.customSelectSubtext}>
              {selectedSkill
                ? "Nhấn để chọn kỹ năng khác"
                : `${totalSkills} kỹ năng có sẵn trong hệ thống`}
            </Text>
          </View>
        </View>
        <Ionicons name="chevron-down" size={20} color="#64748B" />
      </TouchableOpacity>

      <View style={styles.actionContainer}>
        <TouchableOpacity
          activeOpacity={0.82}
          style={[
            styles.addButton,
            (loading || !selectedSkill || isRegistered) && styles.disabledButton,
          ]}
          onPress={onAdd}
          disabled={loading || !selectedSkill || isRegistered}
        >
          <Ionicons name="add" size={19} color="#FFFFFF" />
          <Text style={styles.buttonText}>
            {isRegistered ? "Đã đăng ký" : "Thêm kỹ năng"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.82}
          style={[
            styles.deleteButton,
            (loading || !selectedSkill || !isRegistered) && styles.disabledDeleteButton,
          ]}
          onPress={onDelete}
          disabled={loading || !selectedSkill || !isRegistered}
        >
          <Ionicons name="trash-outline" size={17} color="#FFFFFF" />
          <Text style={styles.buttonText}>Gỡ bỏ</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.helperRow}>
        <Ionicons name="information-circle-outline" size={16} color="#94A3B8" />
        <Text style={styles.helperText}>
          Chọn kỹ năng trong danh sách để thêm mới hoặc gỡ khỏi hồ sơ.
        </Text>
      </View>
    </View>
  );
}
