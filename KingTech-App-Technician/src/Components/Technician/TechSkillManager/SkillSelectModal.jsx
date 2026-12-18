import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./skillStyles";

export default function SkillSelectModal({
  visible,
  skills = [],
  techSkills = [],
  selected,
  search,
  onSearchChange,
  onSelect,
  onClose,
  onConfirm,
}) {
  const insets = useSafeAreaInsets();

  const renderItem = ({ item }) => {
    const isSelected = String(selected) === String(item.id);
    const isRegistered = techSkills.some(
      (skill) => String(skill.id) === String(item.id)
    );

    return (
      <TouchableOpacity
        activeOpacity={0.78}
        style={[
          styles.modalSkillItem,
          isSelected && styles.modalSkillItemSelected,
        ]}
        onPress={() => onSelect(item.id)}
      >
        <View
          style={[
            styles.modalSkillIcon,
            isSelected && styles.modalSkillIconSelected,
          ]}
        >
          <Ionicons
            name="construct-outline"
            size={20}
            color={isSelected ? "#FFFFFF" : "#F97316"}
          />
        </View>

        <View style={styles.modalSkillInfo}>
          <Text
            style={[
              styles.modalSkillName,
              isSelected && styles.modalSkillNameSelected,
            ]}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <View style={styles.modalSkillMeta}>
            <View
              style={[
                styles.statusDot,
                isRegistered ? styles.statusDotActive : styles.statusDotInactive,
              ]}
            />
            <Text style={styles.modalSkillDescription}>
              {isRegistered ? "Đã có trong hồ sơ" : "Chưa đăng ký"}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.radioOuter,
            isSelected && styles.radioOuterSelected,
          ]}
        >
          {isSelected && <View style={styles.radioInner} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalKeyboard}
        >
          <View
            style={[
              styles.modalContent,
              { paddingBottom: Math.max(insets.bottom, 14) },
            ]}
          >
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalEyebrow}>DANH MỤC CHUYÊN MÔN</Text>
                <Text style={styles.modalTitle}>Chọn kỹ năng</Text>
                <Text style={styles.modalSubtitle}>
                  Chọn kỹ năng bạn muốn thêm hoặc quản lý
                </Text>
              </View>

              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={onClose}
                activeOpacity={0.75}
              >
                <Ionicons name="close" size={21} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={19} color="#94A3B8" />
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm kỹ năng..."
                placeholderTextColor="#94A3B8"
                value={search}
                onChangeText={onSearchChange}
                returnKeyType="search"
              />
              {!!search && (
                <TouchableOpacity onPress={() => onSearchChange("")}>
                  <Ionicons name="close-circle" size={19} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.modalListHeader}>
              <Text style={styles.modalListTitle}>TẤT CẢ KỸ NĂNG</Text>
              <Text style={styles.modalListCount}>{skills.length} kết quả</Text>
            </View>

            <FlatList
              data={skills}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.modalList}
              ListEmptyComponent={
                <View style={styles.modalEmpty}>
                  <View style={styles.modalEmptyIcon}>
                    <Ionicons
                      name="search-outline"
                      size={27}
                      color="#CBD5E1"
                    />
                  </View>
                  <Text style={styles.modalEmptyTitle}>
                    Không tìm thấy kỹ năng
                  </Text>
                  <Text style={styles.modalEmptyText}>
                    Hãy thử từ khóa tìm kiếm khác.
                  </Text>
                </View>
              }
            />

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={onConfirm}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={19}
                  color="#FFFFFF"
                />
                <Text style={styles.confirmButtonText}>Xác nhận lựa chọn</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
