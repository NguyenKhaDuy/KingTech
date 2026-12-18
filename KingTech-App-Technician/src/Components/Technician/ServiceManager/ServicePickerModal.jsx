import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./serviceStyles";

export default function ServicePickerModal({
  visible,
  services = [],
  techServices = [],
  selected,
  search,
  onSearchChange,
  onSelect,
  onClose,
  onConfirm,
}) {
  const insets = useSafeAreaInsets();
  const keyword = (search || "").trim().toLowerCase();

  const filteredServices = keyword
    ? services.filter((service) =>
        service.name?.toLowerCase().includes(keyword)
      )
    : services;

  const handleConfirm = () => {
    Keyboard.dismiss();
    onConfirm();
  };

  const renderItem = ({ item }) => {
    const isSelected = String(selected) === String(item.id);
    const isRegistered = techServices.some(
      (service) => String(service.id) === String(item.id)
    );

    return (
      <TouchableOpacity
        activeOpacity={0.78}
        style={[
          styles.pickerServiceItem,
          isSelected && styles.pickerServiceItemSelected,
        ]}
        onPress={() => onSelect(item.id)}
      >
        <View
          style={[
            styles.pickerServiceIcon,
            isSelected && styles.pickerServiceIconSelected,
          ]}
        >
          <Ionicons
            name="briefcase-outline"
            size={20}
            color={isSelected ? "#FFFFFF" : "#F97316"}
          />
        </View>

        <View style={styles.pickerServiceInfo}>
          <Text
            style={[
              styles.pickerServiceName,
              isSelected && styles.pickerServiceNameSelected,
            ]}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <View style={styles.pickerServiceMeta}>
            <View
              style={[
                styles.statusDot,
                isRegistered ? styles.statusDotActive : styles.statusDotInactive,
              ]}
            />
            <Text style={styles.pickerServiceDescription}>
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
      <View style={styles.pickerOverlay}>
        <TouchableOpacity
          style={styles.pickerBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <KeyboardAvoidingView
          style={styles.pickerKeyboard}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View
            style={[
              styles.pickerContent,
              { paddingBottom: Math.max(insets.bottom, 14) },
            ]}
          >
            <View style={styles.pickerHandle} />

            <View style={styles.pickerHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.pickerEyebrow}>DANH MỤC KINGTECH</Text>
                <Text style={styles.pickerTitle}>Chọn dịch vụ</Text>
                <Text style={styles.pickerSubtitle}>
                  Chọn dịch vụ mà bạn có thể cung cấp cho khách hàng
                </Text>
              </View>

              <TouchableOpacity
                style={styles.pickerCloseButton}
                onPress={onClose}
                activeOpacity={0.75}
              >
                <Ionicons name="close" size={21} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.pickerSearchBox}>
              <Ionicons name="search-outline" size={19} color="#94A3B8" />
              <TextInput
                style={styles.pickerSearchInput}
                placeholder="Tìm kiếm dịch vụ..."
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

            <View style={styles.pickerListHeader}>
              <Text style={styles.pickerListTitle}>TẤT CẢ DỊCH VỤ</Text>
              <Text style={styles.pickerListCount}>
                {filteredServices.length} kết quả
              </Text>
            </View>

            <FlatList
              data={filteredServices}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderItem}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.pickerList}
              ListEmptyComponent={
                <View style={styles.pickerEmpty}>
                  <View style={styles.pickerEmptyIcon}>
                    <Ionicons
                      name="search-outline"
                      size={27}
                      color="#CBD5E1"
                    />
                  </View>
                  <Text style={styles.pickerEmptyTitle}>
                    Không tìm thấy dịch vụ
                  </Text>
                  <Text style={styles.pickerEmptyText}>
                    Hãy thử từ khóa tìm kiếm khác.
                  </Text>
                </View>
              }
            />

            <View style={styles.pickerFooter}>
              <TouchableOpacity
                style={styles.pickerCancelButton}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <Text style={styles.pickerCancelText}>Hủy</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.pickerConfirmButton}
                onPress={handleConfirm}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={19}
                  color="#FFFFFF"
                />
                <Text style={styles.pickerConfirmText}>Xác nhận lựa chọn</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}
