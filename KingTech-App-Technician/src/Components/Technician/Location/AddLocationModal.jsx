import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  Modal,
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, styles } from "./locationStyles";

export default function AddLocationModal({
  visible,
  onClose,
  searchText,
  onSearchChange,
  locations = [],
  allCount = 0,
  assignedCount = 0,
  addingId,
  loading,
  onAdd,
}) {
  const insets = useSafeAreaInsets();

  const renderItem = ({ item }) => {
    const isAdding = String(addingId) === String(item.id);

    return (
      <View style={styles.pickerRow}>
        <View style={styles.locationIcon}>
          <Ionicons name="location-outline" size={18} color={COLORS.primary} />
        </View>

        <View style={styles.pickerInfo}>
          <Text style={styles.pickerName} numberOfLines={2}>
            {item.ward || "Chưa cập nhật phường/xã"}
          </Text>
          <Text style={styles.pickerAddress} numberOfLines={2}>
            {[item.district, item.conscious].filter(Boolean).join(", ") || "Chưa có địa chỉ"}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.pickerAdd}
          onPress={() => onAdd(item)}
          disabled={loading}
          activeOpacity={0.8}
        >
          {isAdding ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="add" size={15} color="#FFFFFF" />
              <Text style={styles.pickerAddText}>Thêm</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
          style={{ width: "100%", justifyContent: "flex-end" }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={[styles.modalPanel, { paddingBottom: Math.max(insets.bottom, 12) }]}>
            <View style={styles.modalHandle} />

            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalOverline}>DANH MỤC ĐỊA BÀN</Text>
                <Text style={styles.modalTitle}>Thêm khu vực</Text>
                <Text style={styles.modalSubtitle}>
                  Chọn khu vực bạn có thể nhận yêu cầu sửa chữa
                </Text>
              </View>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <Ionicons name="close" size={20} color={COLORS.subText} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={18} color={COLORS.muted} />
              <TextInput
                value={searchText}
                onChangeText={onSearchChange}
                placeholder="Tìm phường, quận, tỉnh/thành..."
                placeholderTextColor={COLORS.muted}
                style={styles.searchInput}
                returnKeyType="search"
                autoCorrect={false}
              />
              {!!searchText && (
                <TouchableOpacity onPress={() => onSearchChange("")}>
                  <Ionicons name="close-circle" size={17} color={COLORS.muted} />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.modalListHeader}>
              <Text style={styles.modalListTitle}>KHU VỰC CÓ THỂ THÊM</Text>
              <Text style={styles.modalListCount}>{locations.length} kết quả</Text>
            </View>

            <FlatList
              data={locations}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderItem}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 12, flexGrow: locations.length === 0 ? 1 : 0 }}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <View style={styles.emptyIcon}>
                    <Ionicons name="search-outline" size={28} color="#94A3B8" />
                  </View>
                  <Text style={styles.emptyTitle}>Không tìm thấy khu vực</Text>
                  <Text style={styles.emptyDescription}>
                    {allCount <= assignedCount
                      ? "Bạn đã thêm tất cả khu vực hiện có."
                      : "Hãy thử tìm bằng tên phường, quận hoặc tỉnh/thành phố khác."}
                  </Text>
                </View>
              }
            />

            <View style={styles.modalFooter}>
              <Text style={{ color: COLORS.muted, fontSize: 9, textAlign: "center", marginBottom: 9 }}>
                Đã đăng ký {assignedCount}/{allCount} khu vực
              </Text>
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => {
                  Keyboard.dismiss();
                  onClose();
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCloseText}>Đóng</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
