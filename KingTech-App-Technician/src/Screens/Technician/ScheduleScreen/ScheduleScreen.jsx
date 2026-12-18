import React, { useCallback, useEffect, useMemo, useState } from "react";

import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Platform,
  StatusBar,
  TouchableOpacity,
  Modal,
  Pressable,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  apiGet,
  apiPost,
  apiPut,
  apiDelete,
  getUser,
  getToken,
} from "../../../utils/api";

import {
  COLORS,
  formatDate,
  formatDateForAPI,
  formatTime,
  parseTime,
  getTimeNumber,
} from "../../../Components/Technician/Schedule/scheduleUtils";

import styles from "../../../Components/Technician/Schedule/scheduleStyles";

import ScheduleHeader from "../../../Components/Technician/Schedule/ScheduleHeader";
import ScheduleCard from "../../../Components/Technician/Schedule/ScheduleCard";
import ScheduleEmpty from "../../../Components/Technician/Schedule/ScheduleEmpty";
import ScheduleFloatingButton from "../../../Components/Technician/Schedule/ScheduleFloatingButton";
import ScheduleFormModal from "../../../Components/Technician/Schedule/ScheduleFormModal";

function ScheduleAlert({
  visible,
  title,
  message,
  type = "success",
  confirmText = "Đóng",
  cancelText = "Hủy",
  onConfirm,
  onCancel,
}) {
  const config = {
    success: {
      icon: "checkmark-circle",
      color: "#16A34A",
      background: "#DCFCE7",
    },
    error: {
      icon: "close-circle",
      color: "#DC2626",
      background: "#FEE2E2",
    },
    warning: {
      icon: "alert-circle",
      color: "#F59E0B",
      background: "#FEF3C7",
    },
    confirm: {
      icon: "help-circle",
      color: "#FF6600",
      background: "#FFF0E6",
    },
  };

  const current = config[type] || config.success;
  const isConfirm = type === "confirm";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel || onConfirm}
    >
      <Pressable style={alertStyles.overlay} onPress={onCancel || onConfirm}>
        <Pressable
          style={alertStyles.dialog}
          onPress={(event) => event.stopPropagation()}
        >
          <View
            style={[
              alertStyles.iconCircle,
              { backgroundColor: current.background },
            ]}
          >
            <Ionicons name={current.icon} size={42} color={current.color} />
          </View>

          <Text style={alertStyles.title}>{title || "Thông báo"}</Text>

          <Text style={alertStyles.message}>{message}</Text>

          <View style={alertStyles.buttonContainer}>
            {isConfirm && (
              <TouchableOpacity
                activeOpacity={0.8}
                style={alertStyles.cancelButton}
                onPress={onCancel}
              >
                <Text style={alertStyles.cancelText}>{cancelText}</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                alertStyles.confirmButton,
                { backgroundColor: current.color },
              ]}
              onPress={onConfirm}
            >
              <Text style={alertStyles.confirmText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const alertStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.48)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },

  dialog: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingHorizontal: 23,
    paddingTop: 28,
    paddingBottom: 23,
    alignItems: "center",
    elevation: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 18,
  },

  iconCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 17,
  },

  title: {
    fontSize: 19,
    fontWeight: "800",
    color: "#222",
    textAlign: "center",
  },

  message: {
    fontSize: 14,
    lineHeight: 22,
    color: "#777",
    textAlign: "center",
    marginTop: 10,
    marginBottom: 24,
  },

  buttonContainer: {
    width: "100%",
    flexDirection: "row",
    gap: 10,
  },

  confirmButton: {
    minHeight: 49,
    borderRadius: 13,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
  },

  confirmText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },

  cancelButton: {
    minHeight: 49,
    borderRadius: 13,
    paddingHorizontal: 18,
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
    backgroundColor: "#F2F3F5",
  },

  cancelText: {
    color: "#555",
    fontSize: 14,
    fontWeight: "700",
  },
});

const normalizeDate = (value) => {
  if (!value) return "";

  const parts = String(value).trim().split(/[-/]/);

  if (parts.length !== 3) return "";

  let year;
  let month;
  let day;

  if (parts[0].length === 4) {
    [year, month, day] = parts;
  } else {
    [day, month, year] = parts;
  }

  year = Number(year);
  month = Number(month);
  day = Number(day);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return "";
  }

  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

const parseScheduleDate = (value) => {
  const normalized = normalizeDate(value);

  if (!normalized) return new Date();

  const [year, month, day] = normalized.split("-").map(Number);

  return new Date(year, month - 1, day);
};

export default function ScheduleScreen() {
  const tabBarHeight = useBottomTabBarHeight();

  const [schedules, setSchedules] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [technicianId, setTechnicianId] = useState(null);

  const [selectedDate, setSelectedDate] = useState(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState(null);

  const [formDate, setFormDate] = useState(new Date());

  const [formStart, setFormStart] = useState(() => {
    const date = new Date();
    date.setHours(8, 0, 0, 0);
    return date;
  });

  const [formEnd, setFormEnd] = useState(() => {
    const date = new Date();
    date.setHours(17, 0, 0, 0);
    return date;
  });

  const [showFilterPicker, setShowFilterPicker] = useState(false);
  const [pickerType, setPickerType] = useState(null);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    message: "",
    type: "success",
    confirmText: "Đóng",
    cancelText: "Hủy",
    onConfirm: null,
    onCancel: null,
  });

  const showAlert = useCallback((config) => {
    setAlertConfig({
      visible: true,
      title: config.title || "Thông báo",
      message: config.message || "",
      type: config.type || "success",
      confirmText: config.confirmText || "Đóng",
      cancelText: config.cancelText || "Hủy",
      onConfirm: config.onConfirm || null,
      onCancel: config.onCancel || null,
    });
  }, []);

  const closeAlert = useCallback(() => {
    setAlertConfig((prev) => ({
      ...prev,
      visible: false,
      onConfirm: null,
      onCancel: null,
    }));
  }, []);

  const handleAlertConfirm = () => {
    const callback = alertConfig.onConfirm;

    closeAlert();

    if (callback) {
      callback();
    }
  };

  const handleAlertCancel = () => {
    const callback = alertConfig.onCancel;

    closeAlert();

    if (callback) {
      callback();
    }
  };

  const getTechnicianInfo = async () => {
    const [token, user] = await Promise.all([getToken(), getUser()]);
    if (!token) throw new Error("Không tìm thấy token đăng nhập");

    let id =
      user?.id_user ??
      user?.id_technician ??
      user?.idTechnician ??
      user?.id ??
      user?.userId ??
      user?.username;

    // Giữ cơ chế dự phòng đọc ID từ JWT khi user chưa có ID.
    if (!id) {
      try {
        const payload = token.replace(/^Bearer\s+/i, "").split(".")[1];
        const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
        const decoded = JSON.parse(
          decodeURIComponent(
            global
              .atob(normalized)
              .split("")
              .map(
                (char) =>
                  "%" + ("00" + char.charCodeAt(0).toString(16)).slice(-2),
              )
              .join(""),
          ),
        );
        id =
          decoded.id_user ??
          decoded.id_technician ??
          decoded.idTechnician ??
          decoded.id ??
          decoded.sub;
      } catch (error) {
        console.log("Lỗi đọc JWT:", error);
      }
    }

    if (!id) throw new Error("Không xác định được ID thợ kỹ thuật");
    return { id: String(id) };
  };

  // API chung đã có baseURL /api và tự đính kèm Bearer token.
  const request = useCallback(async (endpoint, method = "GET", body = null) => {
    try {
      switch (method.toUpperCase()) {
        case "POST":
          return await apiPost(endpoint, body);
        case "PUT":
          return await apiPut(endpoint, body);
        case "DELETE":
          return await apiDelete(endpoint);
        default:
          return await apiGet(endpoint);
      }
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        "Lỗi máy chủ";
      throw new Error(message);
    }
  }, []);

  const loadSchedules = useCallback(
    async (id) => {
      if (!id) return;

      const allSchedules = [];

      const firstUrl = `/technician/schedule/id-technician=${encodeURIComponent(id)}?pageNo=1`;
      const firstResult = await request(firstUrl);

      if (!firstResult || !Array.isArray(firstResult.data)) {
        throw new Error("Dữ liệu lịch làm việc không hợp lệ");
      }

      const totalPage = Math.max(1, Number(firstResult.total_page || 1));

      allSchedules.push(...firstResult.data);

      for (let pageNo = 2; pageNo <= totalPage; pageNo++) {
        const result = await request(
          `/technician/schedule/id-technician=${encodeURIComponent(id)}?pageNo=${pageNo}`,
        );

        if (Array.isArray(result?.data)) {
          allSchedules.push(...result.data);
        }
      }

      const uniqueSchedules = Array.from(
        new Map(allSchedules.map((item) => [item.idSchedule, item])).values(),
      );

      uniqueSchedules.sort((a, b) => {
        const dateA = normalizeDate(a.date);
        const dateB = normalizeDate(b.date);

        if (dateA !== dateB) {
          return dateB.localeCompare(dateA);
        }

        return String(a.time_start || "").localeCompare(
          String(b.time_start || ""),
        );
      });

      setSchedules(uniqueSchedules);
    },
    [request],
  );

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        setLoading(true);

        const info = await getTechnicianInfo();

        if (!mounted) return;

        setTechnicianId(info.id);

        await loadSchedules(info.id);
      } catch (error) {
        if (mounted) {
          showAlert({
            title: "Lỗi khởi tạo",
            message: error.message,
            type: "error",
          });
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    init();

    return () => {
      mounted = false;
    };
  }, [loadSchedules, showAlert]);

  const onRefresh = async () => {
    try {
      setRefreshing(true);
      await loadSchedules(technicianId);
    } catch (error) {
      showAlert({
        title: "Không thể tải lịch",
        message: error.message,
        type: "error",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const filteredSchedules = useMemo(() => {
    if (!selectedDate) return schedules;

    const selectedKey = normalizeDate(formatDate(selectedDate));

    return schedules.filter((item) => normalizeDate(item.date) === selectedKey);
  }, [schedules, selectedDate]);

  const totalSchedules = schedules.length;

  const todayKey = normalizeDate(formatDate(new Date()));

  const todaySchedules = schedules.filter(
    (item) => normalizeDate(item.date) === todayKey,
  ).length;

  const totalWorkingHours = useMemo(() => {
    return schedules.reduce((total, item) => {
      if (!item.time_start || !item.time_end) return total;

      const start = getTimeNumber(item.time_start);
      const end = getTimeNumber(item.time_end);

      let duration = end - start;

      if (duration < 0) duration += 24 * 60;

      return total + duration;
    }, 0);
  }, [schedules]);

  const openAddModal = () => {
    setEditingSchedule(null);

    setFormDate(selectedDate || new Date());

    const start = new Date();
    start.setHours(8, 0, 0, 0);

    const end = new Date();
    end.setHours(17, 0, 0, 0);

    setFormStart(start);
    setFormEnd(end);

    setPickerType(null);
    setModalVisible(true);
  };

  const openEditModal = (item) => {
    setEditingSchedule(item);

    setFormDate(parseScheduleDate(item.date));
    setFormStart(parseTime(item.time_start));
    setFormEnd(parseTime(item.time_end));

    setPickerType(null);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setPickerType(null);
  };

  const handleSave = async () => {
    if (!technicianId) {
      showAlert({
        title: "Không thể thực hiện",
        message: "Không xác định được thợ kỹ thuật. Vui lòng đăng nhập lại.",
        type: "error",
      });
      return;
    }

    const start = getTimeNumber(formatTime(formStart));
    const end = getTimeNumber(formatTime(formEnd));

    if (end <= start) {
      showAlert({
        title: "Thời gian không hợp lệ",
        message: "Giờ kết thúc phải lớn hơn giờ bắt đầu.",
        type: "warning",
      });
      return;
    }

    const payload = {
      id_schedule: editingSchedule ? editingSchedule.idSchedule : null,
      date: formatDateForAPI(formDate),
      time_start: formatTime(formStart),
      time_end: formatTime(formEnd),
      user_id: technicianId,
    };

    try {
      setSaving(true);

      if (editingSchedule) {
        await request("/technician/schedule/", "PUT", payload);

        closeModal();

        await loadSchedules(technicianId);

        showAlert({
          title: "Cập nhật thành công",
          message: "Lịch làm việc của bạn đã được cập nhật.",
          type: "success",
        });
      } else {
        await request("/technician/schedule/", "POST", payload);

        closeModal();

        await loadSchedules(technicianId);

        showAlert({
          title: "Thêm lịch thành công",
          message: "Lịch làm việc mới đã được tạo.",
          type: "success",
        });
      }
    } catch (error) {

      showAlert({
        title: "Không thể lưu lịch",
        message: error.message || "Đã xảy ra lỗi. Vui lòng thử lại.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (item) => {
    showAlert({
      title: "Xác nhận xóa lịch",
      message: `Bạn có chắc chắn muốn xóa lịch ngày ${item.date} (${item.time_start?.slice(0, 5)} - ${item.time_end?.slice(0, 5)}) không?`,
      type: "confirm",
      confirmText: "Xóa lịch",
      cancelText: "Giữ lại",

      onConfirm: async () => {
        try {
          await request(
            `/technician/schedule/id-schedule=${encodeURIComponent(item.idSchedule)}`,
            "DELETE",
          );

          setSchedules((previous) =>
            previous.filter(
              (schedule) => schedule.idSchedule !== item.idSchedule,
            ),
          );

          showAlert({
            title: "Đã xóa lịch",
            message: "Lịch làm việc đã được xóa thành công.",
            type: "success",
          });
        } catch (error) {

          showAlert({
            title: "Xóa lịch thất bại",
            message: error.message || "Không thể xóa lịch này.",
            type: "error",
          });
        }
      },
    });
  };

  const handleFormPickerChange = (event, value) => {
    if (Platform.OS === "android") {
      setPickerType(null);
    }

    if (event.type === "dismissed" || !value) return;

    if (pickerType === "date") setFormDate(value);
    if (pickerType === "start") setFormStart(value);
    if (pickerType === "end") setFormEnd(value);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <StatusBar
          backgroundColor={COLORS.background}
          barStyle="dark-content"
        />

        <View style={styles.topHeader}>
          <Text style={styles.headerTitle}>Lịch làm việc</Text>
          <Text style={styles.headerSubtitle}>
            Sắp xếp thời gian nhận công việc
          </Text>
        </View>

        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Đang tải lịch làm việc...</Text>
        </View>

        <ScheduleAlert
          visible={alertConfig.visible}
          title={alertConfig.title}
          message={alertConfig.message}
          type={alertConfig.type}
          confirmText={alertConfig.confirmText}
          cancelText={alertConfig.cancelText}
          onConfirm={handleAlertConfirm}
          onCancel={handleAlertCancel}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />

      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Lịch làm việc</Text>
        <Text style={styles.headerSubtitle}>
          Sắp xếp thời gian nhận công việc
        </Text>
      </View>

      <View style={styles.contentPanel}>
        <FlatList
          data={filteredSchedules}
          keyExtractor={(item, index) => String(item.idSchedule ?? index)}
          renderItem={({ item, index }) => (
            <ScheduleCard
              item={item}
              index={index}
              onEdit={openEditModal}
              onDelete={handleDelete}
            />
          )}
          ListHeaderComponent={
            <View>
              <ScheduleHeader
                totalSchedules={totalSchedules}
                todaySchedules={todaySchedules}
                totalWorkingHours={totalWorkingHours}
                selectedDate={selectedDate || new Date()}
                filteredCount={filteredSchedules.length}
                onOpenDatePicker={() => setShowFilterPicker(true)}
              />

              {selectedDate !== null && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setSelectedDate(null)}
                  style={styles.showAllButton}
                >
                  <Text style={styles.showAllButtonText}>
                    Hiển thị tất cả lịch
                  </Text>
                </TouchableOpacity>
              )}

              <Text style={styles.scheduleSectionTitle}>
                {selectedDate
                  ? `Lịch ngày ${formatDate(selectedDate)} (${filteredSchedules.length})`
                  : `Tất cả lịch làm việc (${filteredSchedules.length})`}
              </Text>
            </View>
          }
          ListEmptyComponent={<ScheduleEmpty />}
          contentContainerStyle={[
            styles.listContent,
            {
              paddingBottom: tabBarHeight,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
        />
      </View>

      <ScheduleFloatingButton
        bottom={tabBarHeight - 55}
        onPress={openAddModal}
      />

      <ScheduleFormModal
        visible={modalVisible}
        editingSchedule={editingSchedule}
        formDate={formDate}
        formStart={formStart}
        formEnd={formEnd}
        pickerType={pickerType}
        saving={saving}
        onClose={closeModal}
        onSave={handleSave}
        onPickerTypeChange={setPickerType}
        onPickerChange={handleFormPickerChange}
      />

      {showFilterPicker && (
        <DateTimePicker
          value={selectedDate || new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "spinner" : "default"}
          onChange={(event, value) => {
            setShowFilterPicker(false);

            if (event.type === "set" && value) {
              setSelectedDate(value);
            }
          }}
        />
      )}

      <ScheduleAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        confirmText={alertConfig.confirmText}
        cancelText={alertConfig.cancelText}
        onConfirm={handleAlertConfirm}
        onCancel={handleAlertCancel}
      />
    </SafeAreaView>
  );
}
