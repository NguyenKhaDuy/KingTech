import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
  Platform,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import { Ionicons } from "@expo/vector-icons";

import {
  COLORS,
  formatDate,
  formatDisplayDate,
  formatTime,
} from "./scheduleUtils";
import styles from "./scheduleStyles";

export default function ScheduleFormModal({
  visible,
  editingSchedule,
  formDate,
  formStart,
  formEnd,
  pickerType,
  saving,
  onClose,
  onSave,
  onPickerTypeChange,
  onPickerChange,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <View style={styles.modalHeaderInfo}>
              <Text style={styles.modalTitle}>
                {editingSchedule ? "Chỉnh sửa lịch" : "Thêm lịch làm việc"}
              </Text>

              <Text style={styles.modalSubtitle}>
                Thiết lập thời gian làm việc của bạn
              </Text>
            </View>

            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={22} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: 12 }}
          >
            <Text style={styles.inputLabel}>Ngày làm việc</Text>

            <TouchableOpacity
              style={styles.pickerInput}
              onPress={() => onPickerTypeChange("date")}
            >
              <Ionicons
                name="calendar-outline"
                size={21}
                color={COLORS.primary}
              />

              <Text style={styles.pickerInputText}>
                {formatDisplayDate(formatDate(formDate))}
              </Text>

              <Ionicons name="chevron-down" size={18} color={COLORS.subText} />
            </TouchableOpacity>

            <Text style={styles.inputLabel}>Giờ bắt đầu</Text>

            <TouchableOpacity
              style={styles.pickerInput}
              onPress={() => onPickerTypeChange("start")}
            >
              <Ionicons name="time-outline" size={21} color={COLORS.primary} />

              <Text style={styles.pickerInputText}>
                {formatTime(formStart).slice(0, 5)}
              </Text>

              <Ionicons name="chevron-down" size={18} color={COLORS.subText} />
            </TouchableOpacity>

            <Text style={styles.inputLabel}>Giờ kết thúc</Text>

            <TouchableOpacity
              style={styles.pickerInput}
              onPress={() => onPickerTypeChange("end")}
            >
              <Ionicons name="time-outline" size={21} color={COLORS.primary} />

              <Text style={styles.pickerInputText}>
                {formatTime(formEnd).slice(0, 5)}
              </Text>

              <Ionicons name="chevron-down" size={18} color={COLORS.subText} />
            </TouchableOpacity>

            {pickerType && (
              <View style={styles.inlinePicker}>
                <DateTimePicker
                  value={
                    pickerType === "date"
                      ? formDate
                      : pickerType === "start"
                        ? formStart
                        : formEnd
                  }
                  mode={pickerType === "date" ? "date" : "time"}
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  is24Hour
                  onChange={onPickerChange}
                />

                {Platform.OS === "ios" && (
                  <TouchableOpacity
                    style={styles.pickerDoneButton}
                    onPress={() => onPickerTypeChange(null)}
                  >
                    <Text style={styles.pickerDoneText}>Xong</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            <View style={styles.formNote}>
              <Ionicons
                name="information-circle-outline"
                size={19}
                color={COLORS.blue}
              />

              <Text style={styles.formNoteText}>
                Giờ kết thúc phải lớn hơn giờ bắt đầu.
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.saveButton, saving && { opacity: 0.6 }]}
              onPress={onSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={21}
                    color="#FFFFFF"
                  />

                  <Text style={styles.saveButtonText}>
                    {editingSchedule ? "Lưu thay đổi" : "Tạo lịch làm việc"}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Hủy bỏ</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
