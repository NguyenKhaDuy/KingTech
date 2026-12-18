import React, { useState, useEffect, useCallback } from "react";

import { View, StyleSheet, ScrollView, StatusBar } from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { apiGet, apiPost, getUser, getToken } from "../../../utils/api";
import * as Location from "expo-location";

import HomeHeader from "../../../Components/Technician/Home/HomeHeader";
import DashboardStats from "../../../Components/Technician/Home/DashboardStats";
import JobListSection from "../../../Components/Technician/Home/JobListSection";
import AppAlertModal from "../../../Components/Technician/Home/AppAlertModal";
import TechnicianStatistics from "../../../Components/Technician/Home/TechnicianStatistics";

import {
  normalizeStatus,
  parseScheduleDateTime,
  sortJobs,
  formatJobDate,
  formatJobTime,
  getStatusLabel,
} from "../../../Components/Technician/Home/technicianHomeUtils";

const PRIMARY = "#FF6B00";
const BACKGROUND = "#F5F6FA";

export default function HomeTechnicianScreen({ navigation }) {
  const [name, setName] = useState("Kỹ thuật viên");
  const [avatar, setAvatar] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({
    today: 0,
    processing: 0,
    completed: 0,
  });
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [refreshingJobs, setRefreshingJobs] = useState(false);
  const [refreshingLocation, setRefreshingLocation] = useState(false);
  const [currentCoordinates, setCurrentCoordinates] = useState(null);
  const [appAlert, setAppAlert] = useState({
    visible: false,
    type: "success",
    title: "",
    message: "",
  });

  const showAppAlert = (type, title, message) => {
    setAppAlert({ visible: true, type, title, message });
  };

  const closeAppAlert = () => {
    setAppAlert((prev) => ({ ...prev, visible: false }));
  };

  // Lấy GPS hiện tại và gửi lên backend giống API tracking.
  const handleRefreshLocation = async () => {
    if (refreshingLocation) return;

    setRefreshingLocation(true);

    try {
      // Kiểm tra dịch vụ GPS
      const servicesEnabled = await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        showAppAlert(
          "warning",
          "GPS chưa được bật",
          "Vui lòng bật dịch vụ định vị trên thiết bị rồi thử lại.",
        );
        return;
      }

      // Xin quyền GPS
      const permission = await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        showAppAlert(
          "warning",
          "Chưa có quyền truy cập",
          "Vui lòng cấp quyền vị trí cho ứng dụng trong phần cài đặt.",
        );
        return;
      }

      // Lấy tọa độ mới nhất
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const latitude = position?.coords?.latitude;
      const longitude = position?.coords?.longitude;

      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        throw new Error("GPS không trả về tọa độ hợp lệ.");
      }

      const token = await getToken();
      if (!token)
        throw new Error("Không tìm thấy token. Vui lòng đăng nhập lại.");

      await apiPost("/technician/lat-long", { latitude, longitude });

      setCurrentCoordinates({ latitude, longitude });

      showAppAlert(
        "success",
        "Cập nhật thành công",
        `Vị trí hiện tại đã được gửi lên hệ thống.\n\nVĩ độ: ${latitude.toFixed(6)}\nKinh độ: ${longitude.toFixed(6)}`,
      );
    } catch (error) {
      console.error("Lỗi cập nhật vị trí:", error);

      showAppAlert(
        "error",
        "Cập nhật thất bại",
        error?.message || "Vui lòng kiểm tra GPS và kết nối mạng.",
      );
    } finally {
      setRefreshingLocation(false);
    }
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await getUser();
        if (!user) return;

        setName(user?.full_name || "Kỹ thuật viên");
        setAvatar(user?.avatarBase64 || null);
      } catch (error) {
        console.log("Lỗi đọc user:", error);
      }
    };

    loadUser();
  }, []);

  // Lấy toàn bộ dữ liệu phân trang giống JobListScreen để thống kê chính xác.
  const fetchDashboardJobs = useCallback(
    async (isActive = () => true, isRefresh = false) => {
      try {
        if (isRefresh) setRefreshingJobs(true);
        else setLoadingJobs(true);

        const [token, user] = await Promise.all([getToken(), getUser()]);
        if (!token || !user) {
          if (isActive()) {
            setJobs([]);
            setDashboardStats({ today: 0, processing: 0, completed: 0 });
          }
          return;
        }
        const technicianId = user.id_user ?? user.idUser ?? user.id;
        if (!technicianId) throw new Error("Không tìm thấy mã kỹ thuật viên.");

        const fetchPage = (pageNo) =>
          apiGet(
            `/technician/request/id_tech=${encodeURIComponent(technicianId)}?pageNo=${pageNo}`,
          );

        const firstPage = await fetchPage(1);
        let allRawJobs = Array.isArray(firstPage?.data)
          ? [...firstPage.data]
          : [];
        const totalPage = Math.max(1, Number(firstPage?.total_page) || 1);

        // Lấy tiếp các trang để thống kê không bị giới hạn ở trang đầu.
        for (let pageNo = 2; pageNo <= totalPage; pageNo += 1) {
          const pageJson = await fetchPage(pageNo);
          if (Array.isArray(pageJson?.data)) {
            allRawJobs = allRawJobs.concat(pageJson.data);
          }
        }

        const mappedJobs = allRawJobs.map((raw) => {
          const status = raw?.status_code ?? raw?.id_status;
          const currentStatus = normalizeStatus(status);
          const customer = raw?.customer || {};

          const statusType =
            currentStatus === 7
              ? "processing"
              : currentStatus === 8
                ? "completed"
                : "pending";

          return {
            id: String(raw?.id_request ?? raw?.id ?? Math.random()),
            code:
              raw?.request_code || raw?.code || `Đơn #${raw?.id_request ?? ""}`,
            customer: customer?.full_name || raw?.customer_name || "Khách hàng",
            address:
              raw?.address ||
              raw?.address_detail ||
              raw?.customer_address ||
              customer?.address ||
              raw?.location ||
              "Chưa có địa chỉ",
            time: formatJobTime(raw),
            date: formatJobDate(raw),
            service:
              raw?.name_service || raw?.service?.nameService || "Chưa xác định",
            status: getStatusLabel(status),
            statusType,
            currentStatus,
            raw,
          };
        });

        const sortedAllJobs = sortJobs(mappedJobs);
        // Chỉ hiện đơn chưa hoàn thành và chưa bị hủy; tối đa 3 đơn ưu tiên.
        const unfinishedJobs = sortedAllJobs
          .filter((item) => ![8, 14].includes(item.currentStatus))
          .slice(0, 3);

        const today = new Date();
        const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

        const todayCount = allRawJobs.filter((raw) => {
          const timestamp = parseScheduleDateTime(raw);
          if (!Number.isFinite(timestamp)) return false;
          const date = new Date(timestamp);
          const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
          return key === todayKey;
        }).length;

        const processingCount = allRawJobs.filter(
          (raw) => normalizeStatus(raw?.status_code ?? raw?.id_status) === 7,
        ).length;

        const completedCount = allRawJobs.filter(
          (raw) => normalizeStatus(raw?.status_code ?? raw?.id_status) === 8,
        ).length;

        if (isActive()) {
          setJobs(unfinishedJobs);
          setDashboardStats({
            today: todayCount,
            processing: processingCount,
            completed: completedCount,
          });
        }
      } catch (error) {
        console.error("Lỗi tải dữ liệu Home Technician:", error);
        if (isActive()) {
          showAppAlert(
            "error",
            "Không thể tải công việc",
            error?.message || "Vui lòng kiểm tra kết nối và thử lại.",
          );
        }
      } finally {
        if (isActive()) {
          setLoadingJobs(false);
          setRefreshingJobs(false);
        }
      }
    },
    [],
  );

  // Tải dữ liệu mới mỗi lần quay lại Home.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      fetchDashboardJobs(() => active);
      return () => {
        active = false;
      };
    }, [fetchDashboardJobs]),
  );

  // RequestTechDetailScreen nhận orderId / id_request / id để gọi API:
  // GET /api/request/id={orderId}. Vì vậy Home phải truyền đúng ID đơn.
  const handleViewJob = (item) => {
    const orderId =
      item?.raw?.id_request ??
      item?.raw?.idRequest ??
      item?.id_request ??
      item?.id;

    if (
      orderId === null ||
      orderId === undefined ||
      String(orderId).trim() === ""
    ) {
      showAppAlert(
        "error",
        "Không mở được chi tiết",
        "Không tìm thấy mã đơn hàng. Vui lòng tải lại danh sách công việc.",
      );
      return;
    }

    navigation?.navigate("RequestTechDetail", {
      // Đây là tham số bắt buộc mà RequestTechDetailScreen đang đọc.
      orderId: String(orderId),
      // Gửi kèm dữ liệu tóm tắt nếu màn hình chi tiết cần dùng làm dữ liệu dự phòng.
      id_request: String(orderId),
      job: {
        ...item.raw,
        id: String(orderId),
        id_request: String(orderId),
        code: item.code,
        customer: item.raw?.customer || { full_name: item.customer },
        name_service: item.service,
        location: item.raw?.location || item.address,
        scheduled_date: item.raw?.scheduled_date || item.raw?.scheduledDate,
        scheduled_time: item.raw?.scheduled_time || item.raw?.scheduledTime,
        status_code: item.raw?.status_code ?? item.raw?.id_status,
      },
    });
  };

  const handleNotification = () => {
    navigation?.navigate("Notification");
  };

  const handleRefreshJobs = () => {
    fetchDashboardJobs(() => true, true);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar backgroundColor={PRIMARY} barStyle="light-content" />

      <HomeHeader
        name={name}
        avatar={avatar}
        refreshingLocation={refreshingLocation}
        currentCoordinates={currentCoordinates}
        onNotification={handleNotification}
        onRefreshLocation={handleRefreshLocation}
      />

      <View style={styles.body}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <DashboardStats dashboardStats={dashboardStats} styles={styles} />

          <TechnicianStatistics />

          <JobListSection
            jobs={jobs}
            loading={loadingJobs}
            refreshing={refreshingJobs}
            onRefresh={handleRefreshJobs}
            onViewJob={handleViewJob}
            styles={styles}
          />

        </ScrollView>
      </View>

      <AppAlertModal
        visible={appAlert.visible}
        type={appAlert.type}
        title={appAlert.title}
        message={appAlert.message}
        onClose={closeAppAlert}
        styles={styles}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  alertOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  alertCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 20,
    alignItems: "center",
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  alertIconWrap: {
    width: 66,
    height: 66,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  alertIconSuccess: { backgroundColor: "#E7F8EF" },
  alertIconWarning: { backgroundColor: "#FFF4D9" },
  alertIconError: { backgroundColor: "#FDEBEC" },
  alertTitle: {
    color: "#202431",
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
  },
  alertMessage: {
    color: "#747B89",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginTop: 10,
  },
  alertButton: {
    width: "100%",
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 22,
  },
  alertButtonSuccess: { backgroundColor: "#16A36A" },
  alertButtonWarning: { backgroundColor: "#E99A18" },
  alertButtonError: { backgroundColor: "#E5484D" },
  alertButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

 container: {
  flex: 1,
  backgroundColor: "#FFFFFF",
},

body: {
  flex: 1,
  backgroundColor: "#F5F7FB",
},

  // HEADER
  header: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 23,
  },

  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  welcomeContainer: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },

  helloRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 5,
  },

  helloText: {
    color: "#FFE8D8",
    fontSize: 14,
    fontWeight: "500",
  },

  userName: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
  },

  headerSubtitle: {
    color: "#FFE1CD",
    fontSize: 12,
    marginTop: 5,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  notificationButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  notificationDot: {
    position: "absolute",
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFE066",
    borderWidth: 1,
    borderColor: PRIMARY,
  },

  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },

  workingStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.15)",
  },

  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#6CF0A4",
    marginRight: 7,
  },

  workingStatusText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },

  statusDivider: {
    width: 1,
    height: 15,
    backgroundColor: "rgba(255,255,255,0.4)",
    marginHorizontal: 11,
  },

  workingDate: {
    color: "#FFE8D8",
    fontSize: 11,
    marginLeft: 6,
    flexShrink: 1,
  },

  refreshLocationButton: {
    minHeight: 43,
    marginTop: 11,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },

  refreshLocationButtonDisabled: {
    opacity: 0.7,
  },

  refreshLocationText: {
    color: PRIMARY,
    fontSize: 13,
    fontWeight: "800",
  },

  locationCoordinateText: {
    color: "#FFE8D8",
    fontSize: 10,
    textAlign: "center",
    marginTop: 6,
  },

  // BODY
  body: {
    flex: 1,
    backgroundColor: BACKGROUND,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    overflow: "hidden",
  },

  scrollContent: {
    paddingHorizontal: 17,
    paddingTop: 23,
    paddingBottom: 36,
  },

  // SECTION
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  sectionTitleContainer: {
    flex: 1,
    minWidth: 0,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#202431",
  },

  sectionSubtitle: {
    color: "#9299A6",
    fontSize: 12,
    marginTop: 5,
  },

  todayBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFF0E5",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
    marginLeft: 8,
  },

  todayText: {
    color: PRIMARY,
    fontSize: 11,
    fontWeight: "700",
  },

  // STATS - FIXED
  statsRow: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
    marginBottom: 28,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    elevation: 2,
    shadowColor: "#000000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  statNumber: {
    color: "#202431",
    fontSize: 23,
    fontWeight: "800",
  },

  statLabel: {
    color: "#9299A6",
    fontSize: 11,
    marginTop: 5,
    fontWeight: "500",
  },

  // JOB SECTION
  jobSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  jobCountBadge: {
    backgroundColor: "#FFFFFF",
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginLeft: 8,
  },

  jobCountText: {
    fontSize: 11,
    color: "#777F8D",
    fontWeight: "600",
  },

  // JOB CARD
  jobCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 17,
    padding: 15,
    marginBottom: 13,
    elevation: 2,
    shadowColor: "#000000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  jobHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
  },

  jobCodeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  jobCodeIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: "#FFF0E5",
    alignItems: "center",
    justifyContent: "center",
  },

  jobCode: {
    fontSize: 11,
    fontWeight: "700",
    color: "#818896",
  },

  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },

  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },

  customerName: {
    color: "#252A36",
    fontSize: 15,
    fontWeight: "800",
  },

  serviceName: {
    color: PRIMARY,
    fontSize: 12,
    fontWeight: "600",
    marginTop: 5,
  },

  divider: {
    height: 1,
    backgroundColor: "#F0F1F4",
    marginVertical: 13,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 8,
  },

  infoText: {
    color: "#707887",
    fontSize: 12,
    flex: 1,
  },

  jobFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    marginTop: 5,
    gap: 8,
  },

  detailText: {
    color: PRIMARY,
    fontSize: 12,
    fontWeight: "700",
  },

  detailButton: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },

  jobsLoading: {
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
  },

  jobsLoadingText: {
    marginTop: 9,
    color: "#9299A6",
    fontSize: 12,
  },

  refreshJobsButton: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#FFF0E5",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 11,
    marginTop: 4,
    marginBottom: 12,
  },

  refreshJobsText: {
    color: PRIMARY,
    fontSize: 12,
    fontWeight: "700",
  },

  // EMPTY
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 45,
  },

  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 25,
    backgroundColor: "#ECEFF4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 15,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#333A48",
  },

  emptySubtitle: {
    fontSize: 12,
    color: "#9299A6",
    marginTop: 7,
    textAlign: "center",
  },
});
