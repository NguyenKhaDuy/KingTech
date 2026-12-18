import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Modal,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import {
  apiGet,
  apiPost,
  apiDelete,
  getToken,
  getUser,
} from "../../../utils/api";

import LocationHeader from "../../../Components/Technician/Location/LocationHeader";
import LocationStats from "../../../Components/Technician/Location/LocationStats";
import TechLocationList from "../../../Components/Technician/Location/TechLocationList";
import LocationDetails from "../../../Components/Technician/Location/LocationDetails";
import AddLocationModal from "../../../Components/Technician/Location/AddLocationModal";
import LoadingOverlay from "../../../Components/Technician/Location/LoadingOverlay";

import {
  normalizeLocations,
  isSameLocation,
  getTechnicianIdFromUser,
  getApiErrorMessage,
} from "../../../Components/Technician/Location/locationUtils";
import {
  COLORS,
  styles,
} from "../../../Components/Technician/Location/locationStyles";

const DIALOG_PRESETS = {
  success: {
    icon: "checkmark-circle",
    color: "#16A34A",
    background: "#DCFCE7",
  },
  error: { icon: "close-circle", color: "#DC2626", background: "#FEE2E2" },
  warning: { icon: "alert-circle", color: "#D97706", background: "#FEF3C7" },
  confirm: { icon: "trash-outline", color: "#DC2626", background: "#FEE2E2" },
  info: { icon: "information-circle", color: "#2563EB", background: "#DBEAFE" },
};

export default function TechLocationManagerScreen({ route, navigation }) {
  const routeTechnicianId =
    route?.params?.technicianId ?? route?.params?.id_technician ?? null;

  const [technicianId, setTechnicianId] = useState(
    routeTechnicianId === null ? null : String(routeTechnicianId),
  );

  const [allLocations, setAllLocations] = useState([]);
  const [techLocations, setTechLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [processingMessage, setProcessingMessage] = useState("Đang xử lý...");

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [addingId, setAddingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [dialog, setDialog] = useState({
    visible: false,
    type: "info",
    title: "",
    message: "",
    confirmText: "Đóng",
    cancelText: "Hủy",
    onConfirm: null,
  });

  const showDialog = useCallback((config) => {
    setDialog({
      visible: true,
      type: "info",
      title: "",
      message: "",
      confirmText: "Đóng",
      cancelText: "Hủy",
      onConfirm: null,
      ...config,
    });
  }, []);

  const closeDialog = useCallback(() => {
    setDialog((previous) => ({
      ...previous,
      visible: false,
      onConfirm: null,
    }));
  }, []);

  const confirmDialog = useCallback(() => {
    const callback = dialog.onConfirm;
    closeDialog();
    if (typeof callback === "function") {
      setTimeout(() => callback(), 120);
    }
  }, [dialog.onConfirm, closeDialog]);

  /**
   * Xác định ID thợ:
   * - Ưu tiên route.params.technicianId
   * - Nếu không truyền, lấy từ user đang đăng nhập trong AsyncStorage.
   */
  const resolveTechnicianId = useCallback(async () => {
    if (routeTechnicianId !== null && routeTechnicianId !== undefined) {
      return String(routeTechnicianId);
    }

    const currentUser = await getUser();
    const id = getTechnicianIdFromUser(currentUser);

    if (!id) {
      throw new Error(
        "Không tìm thấy ID kỹ thuật viên. Hãy kiểm tra dữ liệu user đã lưu sau khi đăng nhập.",
      );
    }

    return id;
  }, [routeTechnicianId]);

  /**
   * GET /api/location/
   * Backend trả DataDTO { message, httpStatus, data: LocationDTO[] }
   */
  const fetchAllLocations = useCallback(async () => {
    const response = await apiGet("/location/");
    const list = normalizeLocations(response);
    setAllLocations(list);
    return list;
  }, []);

  /**
   * GET /api/technician/profile/location/id={id_user}
   * Backend trả DataDTO { message, httpStatus, data: LocationDTO[] }
   */
  const fetchTechnicianLocations = useCallback(async (id) => {
    if (!id) throw new Error("Thiếu ID kỹ thuật viên.");

    const response = await apiGet(
      `/technician/profile/location/id=${encodeURIComponent(String(id))}`,
    );
    const list = normalizeLocations(response);
    setTechLocations(list);
    return list;
  }, []);

  const loadData = useCallback(
    async (showError = true) => {
      setInitialLoading(true);

      try {
        const token = await getToken();
        if (!token) {
          throw new Error(
            "Không tìm thấy phiên đăng nhập. Vui lòng đăng nhập lại.",
          );
        }

        const id = await resolveTechnicianId();
        setTechnicianId(id);

        const [allList, assignedList] = await Promise.all([
          fetchAllLocations(),
          fetchTechnicianLocations(id),
        ]);

        setSelectedLocation((current) => {
          if (!current) return null;
          return (
            assignedList.find((item) => isSameLocation(item.id, current.id)) ??
            null
          );
        });
      } catch (error) {
        console.error("[TECH LOCATION] load error:", error);

        if (showError) {
          showDialog({
            type: "error",
            title: "Không tải được dữ liệu",
            message: getApiErrorMessage(
              error,
              "Vui lòng kiểm tra kết nối và thử lại.",
            ),
            confirmText: "Đã hiểu",
          });
        }
      } finally {
        setInitialLoading(false);
      }
    },
    [
      resolveTechnicianId,
      fetchAllLocations,
      fetchTechnicianLocations,
      showDialog,
    ],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  // Lọc theo String ID, không Number(UUID).
  const assignedIdSet = useMemo(
    () => new Set(techLocations.map((item) => String(item.id))),
    [techLocations],
  );

  const availableLocations = useMemo(
    () => allLocations.filter((item) => !assignedIdSet.has(String(item.id))),
    [allLocations, assignedIdSet],
  );

  const filteredLocations = useMemo(() => {
    const keyword = searchText.trim().toLocaleLowerCase("vi");
    if (!keyword) return availableLocations;

    return availableLocations.filter((item) =>
      [item.ward, item.district, item.conscious, item.name]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("vi")
        .includes(keyword),
    );
  }, [availableLocations, searchText]);

  const openAddModal = () => {
    setSearchText("");
    setAddModalVisible(true);
  };

  const closeAddModal = () => {
    setAddModalVisible(false);
    setSearchText("");
  };

  /**
   * POST /api/technician/profile/location/
   * Payload theo code API hiện tại: { id_user, id_location }
   */
  const handleAddLocation = async (location) => {
    if (processing) return;

    const idLocation = location?.id_location ?? location?.id;

    if (!technicianId || !idLocation) {
      showDialog({
        type: "error",
        title: "Thiếu thông tin",
        message: "Không xác định được ID kỹ thuật viên hoặc ID khu vực.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    if (techLocations.some((item) => isSameLocation(item.id, idLocation))) {
      showDialog({
        type: "warning",
        title: "Khu vực đã tồn tại",
        message: "Khu vực này đã có trong danh sách hoạt động của bạn.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    setAddingId(String(idLocation));
    setProcessingMessage("Đang thêm khu vực...");
    setProcessing(true);

    try {
      const token = await getToken();
      if (!token) throw new Error("Phiên đăng nhập đã hết hạn.");

      const response = await apiPost("/technician/profile/location/", {
        id_user: String(technicianId),
        id_location: String(idLocation),
      });

      // Tải lại danh sách từ backend để trạng thái UI luôn khớp database.
      const updatedList = await fetchTechnicianLocations(technicianId);
      const addedFromServer = updatedList.find((item) =>
        isSameLocation(item.id, idLocation),
      );

      // Fallback nếu backend ghi thành công nhưng GET chưa trả dữ liệu mới ngay.
      if (!addedFromServer) {
        setTechLocations((previous) => [
          ...previous.filter((item) => !isSameLocation(item.id, idLocation)),
          location,
        ]);
      }

      setSelectedLocation(addedFromServer ?? location);
      closeAddModal();

      showDialog({
        type: "success",
        title: "Thêm khu vực thành công",
        message: `Đã thêm ${location.name || "khu vực đã chọn"} vào danh sách hoạt động.`,
        confirmText: "Hoàn tất",
      });
    } catch (error) {
      showDialog({
        type: "error",
        title: "Không thể thêm khu vực",
        message: getApiErrorMessage(
          error,
          "Thao tác thêm khu vực thất bại. Vui lòng thử lại.",
        ),
        confirmText: "Đã hiểu",
      });
    } finally {
      setAddingId(null);
      setProcessing(false);
    }
  };

  const askDeleteLocation = (location) => {
    if (processing) return;

    showDialog({
      type: "confirm",
      title: "Xóa khu vực hoạt động?",
      message: `Bạn có chắc muốn xóa khu vực này khỏi hồ sơ?\n\n${location.name || "Khu vực đã chọn"}`,
      confirmText: "Xóa khu vực",
      cancelText: "Giữ lại",
      onConfirm: () => executeDeleteLocation(location),
    });
  };

  /**
   * DELETE /api/technician/profile/location/
   * Giữ kiểu gọi apiDelete config.data như code hiện tại.
   */
  const executeDeleteLocation = async (location) => {
    if (processing) return;

    const idLocation = location?.id_location ?? location?.id;

    if (!technicianId || !idLocation) {
      showDialog({
        type: "error",
        title: "Thiếu thông tin",
        message: "Không xác định được ID khu vực cần xóa.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    setDeletingId(String(idLocation));
    setProcessingMessage("Đang xóa khu vực...");
    setProcessing(true);

    try {
      const token = await getToken();
      if (!token) throw new Error("Phiên đăng nhập đã hết hạn.");

      const response = await apiDelete("/technician/profile/location/", {
        data: {
          id_user: String(technicianId),
          id_location: String(idLocation),
        },
      });

      // Đồng bộ lại từ backend sau khi xóa.
      const updatedList = await fetchTechnicianLocations(technicianId);

      // Nếu API GET phản hồi chậm, bảo đảm item đã xóa không còn trong UI.
      const stillExists = updatedList.some((item) =>
        isSameLocation(item.id, idLocation),
      );
      if (stillExists) {
        setTechLocations((previous) =>
          previous.filter((item) => !isSameLocation(item.id, idLocation)),
        );
      }

      setSelectedLocation((current) =>
        isSameLocation(current?.id, idLocation) ? null : current,
      );

      showDialog({
        type: "success",
        title: "Đã xóa khu vực",
        message: `${location.name || "Khu vực đã chọn"} đã được gỡ khỏi hồ sơ hoạt động.`,
        confirmText: "Hoàn tất",
      });
    } catch (error) {
      showDialog({
        type: "error",
        title: "Không thể xóa khu vực",
        message: getApiErrorMessage(
          error,
          "Thao tác xóa thất bại. Vui lòng thử lại.",
        ),
        confirmText: "Đã hiểu",
      });
    } finally {
      setDeletingId(null);
      setProcessing(false);
    }
  };

  const dialogPreset = DIALOG_PRESETS[dialog.type] || DIALOG_PRESETS.info;

  return (
    <View style={styles.screen}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />

      <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
        <LocationHeader
          onBack={() => navigation.goBack()}
          onRefresh={handleRefresh}
          refreshing={refreshing || initialLoading}
        />

        <ScrollView
          style={styles.body}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
        >
          <View style={styles.intro}>
            <Text style={styles.overline}>QUẢN LÝ HỒ SƠ THỢ</Text>
            <Text style={styles.pageTitle}>Khu vực hoạt động</Text>
            <Text style={styles.pageDescription}>
              Thiết lập địa bàn bạn có thể phục vụ để hệ thống phân phối yêu cầu
              sửa chữa phù hợp.
            </Text>
          </View>

          <LocationStats total={techLocations.length} />

          <TechLocationList
            locations={techLocations}
            selectedLocation={selectedLocation}
            loading={initialLoading}
            deletingId={deletingId}
            onSelect={setSelectedLocation}
            onDelete={askDeleteLocation}
            onAdd={openAddModal}
          />

          <LocationDetails location={selectedLocation} />
        </ScrollView>

        <AddLocationModal
          visible={addModalVisible}
          onClose={closeAddModal}
          searchText={searchText}
          onSearchChange={setSearchText}
          locations={filteredLocations}
          allCount={allLocations.length}
          assignedCount={techLocations.length}
          addingId={addingId}
          loading={processing}
          onAdd={handleAddLocation}
        />
      </SafeAreaView>
      
      <Modal
        visible={dialog.visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeDialog}
      >
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogCard}>
            <View
              style={[
                styles.dialogIcon,
                { backgroundColor: dialogPreset.background },
              ]}
            >
              <Ionicons
                name={dialogPreset.icon}
                size={31}
                color={dialogPreset.color}
              />
            </View>

            <Text style={styles.dialogTitle}>{dialog.title}</Text>
            <Text style={styles.dialogMessage}>{dialog.message}</Text>

            <View style={styles.dialogActions}>
              {dialog.type === "confirm" && (
                <TouchableOpacity
                  style={styles.dialogCancel}
                  onPress={closeDialog}
                  activeOpacity={0.8}
                >
                  <Text style={styles.dialogCancelText}>
                    {dialog.cancelText}
                  </Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.dialogConfirm,
                  {
                    backgroundColor: dialogPreset.color,
                    flex: dialog.type === "confirm" ? 1 : undefined,
                  },
                ]}
                onPress={confirmDialog}
                activeOpacity={0.85}
              >
                <Text style={styles.dialogConfirmText}>
                  {dialog.confirmText}
                </Text>
                {dialog.type === "confirm" && (
                  <Ionicons
                    name="trash-outline"
                    size={15}
                    color="#FFFFFF"
                    style={{ marginLeft: 6 }}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <LoadingOverlay visible={processing} message={processingMessage} />
    </View>
  );
}
