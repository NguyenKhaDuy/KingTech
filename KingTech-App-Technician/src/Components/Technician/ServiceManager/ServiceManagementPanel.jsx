import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./serviceStyles";

export default function ServiceManagementPanel({
  selectedService,
  allServicesCount,
  onOpenPicker,
  onAdd,
  onDelete,
  disabled,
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
            <Text style={styles.sectionTitle}>Cập nhật dịch vụ</Text>
            <Text style={styles.sectionSubtitle}>
              Thêm dịch vụ mới hoặc gỡ dịch vụ hiện có
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.selectedBox}>
        <View style={styles.selectedIcon}>
          <Ionicons name="briefcase" size={21} color="#F97316" />
        </View>
        <View style={styles.selectedInfo}>
          <Text style={styles.selectedLabel}>DỊCH VỤ ĐANG CHỌN</Text>
          <Text style={styles.selectedText} numberOfLines={2}>
            {selectedService?.name || "Chưa chọn dịch vụ"}
          </Text>
        </View>
        {selectedService && (
          <View style={styles.selectedCheck}>
            <Ionicons name="checkmark" size={15} color="#FFFFFF" />
          </View>
        )}
      </View>

      <Text style={styles.inputLabel}>Danh mục dịch vụ</Text>

      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.customSelect}
        onPress={onOpenPicker}
        disabled={disabled}
      >
        <View style={styles.customSelectLeft}>
          <View style={styles.customSelectIcon}>
            <Ionicons name="grid-outline" size={19} color="#F97316" />
          </View>

          <View style={styles.selectInfo}>
            <Text
              style={[
                styles.customSelectText,
                !selectedService && styles.placeholderText,
              ]}
              numberOfLines={1}
            >
              {selectedService?.name || "Chọn dịch vụ muốn quản lý"}
            </Text>
            <Text style={styles.customSelectSubtext}>
              {selectedService
                ? "Nhấn để thay đổi dịch vụ"
                : `${allServicesCount} dịch vụ có sẵn trong hệ thống`}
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
            (disabled || !selectedService || isRegistered) && styles.disabledButton,
          ]}
          onPress={onAdd}
          disabled={disabled || !selectedService || isRegistered}
        >
          <Ionicons name="add" size={19} color="#FFFFFF" />
          <Text style={styles.buttonText}>
            {isRegistered ? "Đã đăng ký" : "Thêm dịch vụ"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.82}
          style={[
            styles.deleteButton,
            (disabled || !selectedService || !isRegistered) && styles.disabledDeleteButton,
          ]}
          onPress={onDelete}
          disabled={disabled || !selectedService || !isRegistered}
        >
          <Ionicons name="trash-outline" size={17} color="#FFFFFF" />
          <Text style={styles.buttonText}>Gỡ bỏ</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.helperRow}>
        <Ionicons name="information-circle-outline" size={16} color="#94A3B8" />
        <Text style={styles.helperText}>
          Chọn dịch vụ trong danh mục để thêm mới hoặc gỡ khỏi hồ sơ kỹ thuật viên.
        </Text>
      </View>
    </View>
  );
}
