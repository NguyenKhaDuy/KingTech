import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Keyboard,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import TechServiceHeader from "../../../Components/Technician/ServiceManager/TechServiceHeader";
import ServiceStatsCard from "../../../Components/Technician/ServiceManager/ServiceStatsCard";
import TechnicianServiceList from "../../../Components/Technician/ServiceManager/TechnicianServiceList";
import ServiceManagementPanel from "../../../Components/Technician/ServiceManager/ServiceManagementPanel";
import ServicePickerModal from "../../../Components/Technician/ServiceManager/ServicePickerModal";
import AppDialog from "../../../Components/Technician/ServiceManager/AppDialog";
import LoadingOverlay from "../../../Components/Technician/ServiceManager/LoadingOverlay";

import {
  apiGet,
  apiPut,
  apiDelete,
  getToken,
  getUser,
} from "../../../utils/api";

import { styles } from "../../../Components/Technician/ServiceManager/serviceStyles";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.response?.data?.detail ||
  error?.message ||
  fallback;

const normalizeServiceList = (response) => {
  const data = response?.data ?? response;
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.content)
      ? data.content
      : Array.isArray(data?.data)
        ? data.data
        : [];

  return list
    .map((item) => ({
      ...item,
      id: item.id ?? item.id_service ?? item.idService ?? item.service_id,
      name:
        item.name ??
        item.nameService ??
        item.service_name ??
        item.title ??
        "Dịch vụ",
    }))
    .filter((item) => item.id !== null && item.id !== undefined);
};

export default function TechServiceManagerScreen({ route, navigation }) {
  const routeTechnicianId = route?.params?.technicianId;

  const [technicianId, setTechnicianId] = useState(routeTechnicianId ?? null);
  const [allServices, setAllServices] = useState([]);
  const [techServices, setTechServices] = useState([]);
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(false);
  const [loadingServices, setLoadingServices] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [tempSelected, setTempSelected] = useState(null);

  const [dialog, setDialog] = useState({
    visible: false,
    type: "info",
    title: "",
    message: "",
    confirmText: "Đóng",
    cancelText: "Hủy",
    onConfirm: null,
  });

  const selectedService = useMemo(
    () =>
      allServices.find((service) => String(service.id) === String(selected)),
    [allServices, selected],
  );

  const isRegistered = useMemo(
    () =>
      techServices.some((service) => String(service.id) === String(selected)),
    [techServices, selected],
  );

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
    setDialog((prev) => ({ ...prev, visible: false, onConfirm: null }));
  }, []);

  const handleDialogConfirm = useCallback(() => {
    const callback = dialog.onConfirm;
    closeDialog();
    if (callback) {
      setTimeout(() => callback(), 150);
    }
  }, [dialog.onConfirm, closeDialog]);

  const resolveTechnicianId = useCallback(async () => {
    const user = await getUser();
    const id =
      routeTechnicianId ??
      user?.id_user ??
      user?.idUser ??
      user?.id_technician ??
      user?.id;

    if (!id) throw new Error("Không tìm thấy ID kỹ thuật viên.");
    return id;
  }, [routeTechnicianId]);

  const fetchTechnicianServices = useCallback(async (id) => {
    const response = await apiGet(
      `/technician/profile/service/id=${encodeURIComponent(String(id))}`,
    );
    return normalizeServiceList(response);
  }, []);

  const loadData = useCallback(
    async (showError = true) => {
      setLoadingServices(true);

      try {
        const [authToken, id] = await Promise.all([
          getToken(),
          resolveTechnicianId(),
        ]);

        if (!authToken) {
          throw new Error(
            "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          );
        }

        setTechnicianId(id);

        const [servicesResponse, technicianServices] = await Promise.all([
          apiGet("/service/all/"),
          fetchTechnicianServices(id),
        ]);

        setAllServices(normalizeServiceList(servicesResponse));
        setTechServices(technicianServices);

        setSelected((current) =>
          technicianServices.some(
            (service) => String(service.id) === String(current),
          )
            ? current
            : null,
        );
      } catch (error) {
        console.error("Lỗi khởi tạo dịch vụ:", error);
        if (showError) {
          showDialog({
            type: "error",
            title: "Không thể tải dữ liệu",
            message: getErrorMessage(error, "Không thể tải danh sách dịch vụ."),
            confirmText: "Đã hiểu",
          });
        }
      } finally {
        setLoadingServices(false);
      }
    },
    [resolveTechnicianId, fetchTechnicianServices, showDialog],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const openServiceModal = () => {
    setTempSelected(selected);
    setSearch("");
    setModalVisible(true);
  };

  const confirmService = () => {
    if (tempSelected === null || tempSelected === undefined) {
      showDialog({
        type: "warning",
        title: "Chưa chọn dịch vụ",
        message: "Vui lòng chọn một dịch vụ trước khi xác nhận.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    setSelected(tempSelected);
    Keyboard.dismiss();
    setModalVisible(false);
  };

  const handleAddService = async () => {
    if (loading) return;

    if (selected === null || selected === undefined) {
      showDialog({
        type: "warning",
        title: "Chưa chọn dịch vụ",
        message: "Vui lòng chọn dịch vụ muốn thêm cho kỹ thuật viên.",
        confirmText: "Chọn dịch vụ",
        onConfirm: openServiceModal,
      });
      return;
    }

    if (isRegistered) {
      showDialog({
        type: "warning",
        title: "Dịch vụ đã tồn tại",
        message: "Kỹ thuật viên đã đăng ký dịch vụ này trước đó.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    setLoading(true);
    try {
      const id = technicianId ?? (await resolveTechnicianId());
      await apiPut("/technician/profile/service/", {
        id_user: id,
        id_service: selected,
      });

      const updated = await fetchTechnicianServices(id);
      setTechServices(updated);

      showDialog({
        type: "success",
        title: "Thêm dịch vụ thành công",
        message: `Dịch vụ "${selectedService?.name || "đã chọn"}" đã được thêm vào danh sách của kỹ thuật viên.`,
        confirmText: "Hoàn tất",
      });
    } catch (error) {
      console.error("Lỗi thêm dịch vụ:", error);
      showDialog({
        type: "error",
        title: "Không thể thêm dịch vụ",
        message: getErrorMessage(error, "Vui lòng thử lại sau."),
        confirmText: "Đã hiểu",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = () => {
    if (loading) return;

    if (selected === null || selected === undefined) {
      showDialog({
        type: "warning",
        title: "Chưa chọn dịch vụ",
        message: "Vui lòng chọn dịch vụ muốn xóa khỏi kỹ thuật viên.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    const service = techServices.find(
      (item) => String(item.id) === String(selected),
    );

    if (!service) {
      showDialog({
        type: "warning",
        title: "Dịch vụ không hợp lệ",
        message: "Dịch vụ này không nằm trong danh sách đăng ký của thợ.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    showDialog({
      type: "confirm",
      title: "Xóa dịch vụ này?",
      message: `Bạn đang yêu cầu xóa dịch vụ:\n\n${service.name}\n\nDịch vụ sẽ bị gỡ khỏi danh sách đăng ký của kỹ thuật viên.`,
      confirmText: "Xóa dịch vụ",
      cancelText: "Giữ lại",
      onConfirm: () => executeDeleteService(service),
    });
  };

  const executeDeleteService = async (service) => {
    if (loading) return;

    setLoading(true);
    try {
      const id = technicianId ?? (await resolveTechnicianId());

      await apiDelete("/technician/profile/service/", {
        data: { id_user: id, id_service: service.id },
      });

      const updated = await fetchTechnicianServices(id);
      setTechServices(updated);
      setSelected(null);

      showDialog({
        type: "success",
        title: "Đã xóa dịch vụ",
        message: `Dịch vụ "${service.name}" đã được xóa khỏi danh sách của kỹ thuật viên.`,
        confirmText: "Hoàn tất",
      });
    } catch (error) {
      console.error("Lỗi xóa dịch vụ:", error);
      showDialog({
        type: "error",
        title: "Không thể xóa dịch vụ",
        message: getErrorMessage(error, "Vui lòng thử lại sau."),
        confirmText: "Đã hiểu",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar backgroundColor="#F97316" barStyle="light-content" />

      <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
        <TechServiceHeader onBack={() => navigation.goBack()} />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#F97316"
              colors={["#F97316"]}
            />
          }
        >
          <View style={styles.intro}>
            <Text style={styles.eyebrow}>HỒ SƠ KỸ THUẬT VIÊN</Text>
            <Text style={styles.pageTitle}>Dịch vụ chuyên môn</Text>
            <Text style={styles.pageDescription}>
              Quản lý những dịch vụ bạn có thể cung cấp cho khách hàng trên
              KingTech.
            </Text>
          </View>

          <ServiceStatsCard count={techServices.length} />

          <TechnicianServiceList
            services={techServices}
            selected={selected}
            loading={loadingServices}
            onSelect={setSelected}
          />

          <ServiceManagementPanel
            selectedService={selectedService}
            allServicesCount={allServices.length}
            onOpenPicker={openServiceModal}
            onAdd={handleAddService}
            onDelete={handleDeleteService}
            disabled={loading || loadingServices}
            isRegistered={isRegistered}
          />

          <TouchableOpacity
            style={styles.refreshButton}
            onPress={onRefresh}
            disabled={loading || loadingServices || refreshing}
            activeOpacity={0.75}
          >
            <Ionicons name="refresh-outline" size={17} color="#EA580C" />
            <Text style={styles.refreshText}>Làm mới dữ liệu</Text>
          </TouchableOpacity>

          <View style={styles.bottomNote}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color="#94A3B8"
            />
            <Text style={styles.bottomNoteText}>
              Cập nhật dịch vụ chính xác giúp khách hàng tìm được kỹ thuật viên
              phù hợp.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <ServicePickerModal
        visible={modalVisible}
        services={allServices}
        techServices={techServices}
        selected={tempSelected}
        search={search}
        onSearchChange={setSearch}
        onSelect={setTempSelected}
        onClose={() => setModalVisible(false)}
        onConfirm={confirmService}
      />

      <AppDialog
        visible={dialog.visible}
        type={dialog.type}
        title={dialog.title}
        message={dialog.message}
        confirmText={dialog.confirmText}
        cancelText={dialog.cancelText}
        onConfirm={handleDialogConfirm}
        onClose={closeDialog}
      />

      <LoadingOverlay
        visible={loading || loadingServices}
        message={loading ? "Đang cập nhật dịch vụ..." : "Đang tải dữ liệu..."}
      />
    </View>
  );
}
