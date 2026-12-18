import React, {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ActivityIndicator,
  AppState,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";

import { addWebSocketListener, connectWebSocket } from "../utils/stompClient";

import { apiGet, apiPut, getToken, getUser } from "../utils/api";

export const NotificationContext = createContext();

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  primaryBorder: "#FED7AA",

  background: "#F5F7FB",
  white: "#FFFFFF",

  heading: "#172033",
  text: "#334155",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E2E8F0",

  red: "#EF4444",
  redLight: "#FEF2F2",
  redBorder: "#FECACA",

  green: "#16A34A",
};

const REQUEST_TIMEOUT = 60;

// CẤU HÌNH HIỂN THỊ THÔNG BÁO KHI APP ĐANG MỞ
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// LẤY ID THÔNG BÁO
const getNotificationId = (item) =>
  item?.id ?? item?.id_notification ?? item?.idNotification ?? null;

// SO SÁNH ID
const sameId = (first, second) =>
  first != null && second != null && String(first) === String(second);

// KIỂM TRA THÔNG BÁO CHƯA ĐỌC
const isUnread = (item) => Number(item?.status_id ?? item?.statusId) !== 1;

// LẤY ID USER
const getUserId = (user) => user?.id_user ?? user?.idUser ?? user?.id ?? null;

// LẤY ID KỸ THUẬT VIÊN
const getTechnicianId = (user) =>
  user?.id_technician ??
  user?.idTechnician ??
  user?.technician?.id_technician ??
  getUserId(user);

// KIỂM TRA ROLE KỸ THUẬT VIÊN
const isTechnician = (user) => {
  if (!user) return false;

  const roles = [
    user?.role,
    user?.role_name,
    user?.roleName,
    user?.authority,
    user?.roleEntity,
    ...(Array.isArray(user?.roles) ? user.roles : []),
    ...(Array.isArray(user?.authorities) ? user.authorities : []),
  ];

  return roles.some((role) => {
    const value =
      typeof role === "object" && role !== null
        ? (role?.authority ??
          role?.name ??
          role?.role ??
          role?.role_name ??
          role?.roleName ??
          role?.name_role ??
          "")
        : role;

    return String(value ?? "")
      .trim()
      .toUpperCase()
      .includes("TECHNICIAN");
  });
};

// LẤY ID YÊU CẦU
const getRequestId = (data) =>
  data?.id_request ??
  data?.idRequest ??
  data?.requestId ??
  data?.request?.id_request ??
  data?.request?.idRequest ??
  data?.data?.id_request ??
  data?.data?.idRequest ??
  null;

// CHUẨN HÓA TYPE
const getNotificationType = (data) =>
  String(data?.type ?? data?.notification_type ?? data?.notificationType ?? "")
    .trim()
    .toUpperCase();

// LẤY THÔNG TIN YÊU CẦU
const getRequestInfo = (data) => {
  const requestId = getRequestId(data);

  const customer =
    data?.customer?.full_name ??
    data?.customer?.fullName ??
    data?.customerName ??
    data?.customer_name ??
    data?.full_name ??
    null;

  const service =
    data?.name_service ??
    data?.serviceName ??
    data?.service_name ??
    data?.service?.nameService ??
    data?.service?.name_service ??
    null;

  const address =
    data?.location ?? data?.address ?? data?.customer?.address ?? null;

  return {
    requestId,
    customer,
    service,
    address,
  };
};

// COMPONENT THÔNG TIN CÔNG VIỆC
const RequestInfoRow = ({ icon, label, value }) => {
  if (!value) return null;

  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={17} color={COLORS.secondary} />
      </View>

      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>

        <Text style={styles.infoValue} numberOfLines={2}>
          {String(value)}
        </Text>
      </View>
    </View>
  );
};

// POPUP NHẬN YÊU CẦU MỚI
const RequestPopup = ({ request, countdown, loading, onAccept, onReject }) => {
  if (!request) return null;

  const info = getRequestInfo(request);

  const progress = Math.max(0, Math.min(1, countdown / REQUEST_TIMEOUT));

  return (
    <Modal
      visible={!!request}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {}}
    >
      <View style={styles.modalRoot}>
        <View style={styles.backdrop} />

        <View style={styles.popup}>
          {/* HEADER */}
          <View style={styles.popupHeader}>
            <View style={styles.headerIcon}>
              <Ionicons name="briefcase" size={26} color={COLORS.primary} />
            </View>

            <View style={styles.headerContent}>
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />

                <Text style={styles.liveText}>YÊU CẦU MỚI</Text>
              </View>

              <Text style={styles.popupTitle}>Có công việc mới!</Text>

              <Text style={styles.popupSubtitle}>
                KingTech vừa gửi một yêu cầu sửa chữa đến bạn.
              </Text>
            </View>
          </View>

          {/* BODY */}
          <View style={styles.popupBody}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>THÔNG TIN CÔNG VIỆC</Text>

              {info.requestId != null && (
                <Text style={styles.requestCode}>
                  #{String(info.requestId).slice(-12)}
                </Text>
              )}
            </View>

            <RequestInfoRow
              icon="person-outline"
              label="Khách hàng"
              value={info.customer}
            />

            <RequestInfoRow
              icon="construct-outline"
              label="Dịch vụ"
              value={info.service}
            />

            <RequestInfoRow
              icon="location-outline"
              label="Địa điểm"
              value={info.address}
            />

            {request.body ? (
              <View style={styles.messageBox}>
                <Ionicons
                  name="information-circle-outline"
                  size={18}
                  color={COLORS.primary}
                />

                <Text style={styles.messageText}>{request.body}</Text>
              </View>
            ) : null}

            {/* COUNTDOWN */}
            <View style={styles.countdownBox}>
              <View style={styles.countdownTop}>
                <View style={styles.countdownLabel}>
                  <Ionicons
                    name="time-outline"
                    size={17}
                    color={COLORS.primary}
                  />

                  <Text style={styles.countdownTitle}>Thời gian phản hồi</Text>
                </View>

                <View
                  style={[
                    styles.countdownNumber,
                    countdown <= 10 && {
                      backgroundColor: COLORS.redLight,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.countdownNumberText,
                      countdown <= 10 && {
                        color: COLORS.red,
                      },
                    ]}
                  >
                    {countdown}s
                  </Text>
                </View>
              </View>

              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${progress * 100}%`,
                      backgroundColor:
                        countdown <= 10 ? COLORS.red : COLORS.primary,
                    },
                  ]}
                />
              </View>

              <Text style={styles.countdownDescription}>
                Vui lòng phản hồi trước khi hết thời gian. Yêu cầu sẽ tự động từ
                chối sau 60 giây.
              </Text>
            </View>
          </View>

          {/* ACTIONS */}
          <View style={styles.actions}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[styles.rejectButton, loading && styles.disabledButton]}
              onPress={onReject}
              disabled={!!loading || countdown <= 0}
            >
              {loading === "reject" ? (
                <ActivityIndicator color={COLORS.red} size="small" />
              ) : (
                <>
                  <Ionicons
                    name="close-circle-outline"
                    size={19}
                    color={COLORS.red}
                  />

                  <Text style={styles.rejectText}>Từ chối</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.acceptButton, loading && styles.disabledButton]}
              onPress={onAccept}
              disabled={!!loading || countdown <= 0}
            >
              {loading === "accept" ? (
                <ActivityIndicator color={COLORS.white} size="small" />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.white}
                  />

                  <Text style={styles.acceptText}>Chấp nhận</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* FOOTER */}
          <View style={styles.secureFooter}>
            <Ionicons
              name="shield-checkmark-outline"
              size={15}
              color={COLORS.muted}
            />

            <Text style={styles.secureText}>Hệ thống KingTech Service</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// NOTIFICATION PROVIDER
export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [requestPopup, setRequestPopup] = useState(null);

  const [countdown, setCountdown] = useState(REQUEST_TIMEOUT);

  const [decisionLoading, setDecisionLoading] = useState(null);

  const popupRef = useRef(null);
  const processingRef = useRef(false);
  const deadlineRef = useRef(null);

  const pendingNotificationIdsRef = useRef(new Set());

  const receivedNotificationIdsRef = useRef(new Set());

  const fetchVersionRef = useRef(0);

  // ĐÓNG POPUP
  const closePopup = useCallback(() => {
    popupRef.current = null;
    deadlineRef.current = null;

    setRequestPopup(null);
    setCountdown(REQUEST_TIMEOUT);
    setDecisionLoading(null);
  }, []);

  // TỰ ĐỘNG CẬP NHẬT SỐ THÔNG BÁO CHƯA ĐỌC
  useEffect(() => {
    setUnreadCount(notifications.filter(isUnread).length);
  }, [notifications]);

  // LẤY DANH SÁCH THÔNG BÁO
  const fetchUnreadCount = useCallback(async () => {
    const version = ++fetchVersionRef.current;

    try {
      const [token, user] = await Promise.all([getToken(), getUser()]);

      const userId = getUserId(user);

      if (!token || userId == null) return;

      const json = await apiGet(
        `/user/notification/id_user=${encodeURIComponent(userId)}`,
      );

      // Bỏ qua response cũ
      if (version !== fetchVersionRef.current) return;

      const currentToken = await getToken();

      if (currentToken !== token) return;

      if (version !== fetchVersionRef.current) return;

      const list = Array.isArray(json)
        ? json
        : Array.isArray(json?.data)
          ? json.data
          : null;

      if (!list) return;

      const ids = new Set(
        list
          .map(getNotificationId)
          .filter((id) => id != null)
          .map(String),
      );

      // Chỉ xóa pending khi backend đã trả về thông báo đó
      ids.forEach((id) => {
        pendingNotificationIdsRef.current.delete(id);
      });

      setNotifications((prev) => {
        const pending = prev.filter((item) => {
          const id = getNotificationId(item);

          return (
            id != null &&
            pendingNotificationIdsRef.current.has(String(id)) &&
            !ids.has(String(id))
          );
        });

        return [...pending, ...list];
      });

      console.log("FETCH NOTIFICATIONS:", list.length);
    } catch (err) {
      console.log(
        "FETCH NOTIFICATION ERROR:",
        err?.response?.data ?? err?.message,
      );
    }
  }, []);

  // KHỞI TẠO KẾT NỐI VÀ THÔNG BÁO
  const initializeNotifications = useCallback(async () => {
    try {
      const token = await getToken();

      if (!token) return;

      await connectWebSocket(token);

      await fetchUnreadCount();
    } catch (error) {
      console.log("INIT NOTIFICATION ERROR:", error?.message);
    }
  }, [fetchUnreadCount]);

  // XÓA TRẠNG THÁI KHI ĐĂNG XUẤT
  const resetNotifications = useCallback(() => {
    fetchVersionRef.current += 1;

    pendingNotificationIdsRef.current.clear();
    receivedNotificationIdsRef.current.clear();

    setNotifications([]);
    setUnreadCount(0);

    closePopup();
  }, [closePopup]);

  // XỬ LÝ CHẤP NHẬN / TỪ CHỐI
  const handleDecision = useCallback(
    async (action, popup = popupRef.current) => {
      if (!popup || processingRef.current) return;

      // Không cho chấp nhận khi hết hạn
      if (
        action === "accept" &&
        deadlineRef.current != null &&
        Date.now() >= deadlineRef.current
      ) {
        action = "reject";
      }

      processingRef.current = true;

      setDecisionLoading(action);

      try {
        const [token, user] = await Promise.all([getToken(), getUser()]);

        if (!token || !user) {
          throw new Error("Bạn chưa đăng nhập.");
        }

        const id_technician = getTechnicianId(user);
        const id_request = getRequestId(popup);

        if (id_technician == null || id_request == null) {
          throw new Error("Thiếu ID kỹ thuật viên hoặc yêu cầu.");
        }

        // Kiểm tra yêu cầu đã bị khách hàng hủy chưa
        if (popupRef.current !== popup) return;

        // Kiểm tra lại thời hạn trước khi gọi API
        if (
          action === "accept" &&
          deadlineRef.current != null &&
          Date.now() >= deadlineRef.current
        ) {
          action = "reject";

          setDecisionLoading("reject");
        }

        const endpoint =
          action === "accept"
            ? "/technician/accept-request/"
            : "/technician/refuse-request/";

        const payload = {
          id_technician,
          id_request,
        };

        console.log("REQUEST ACTION:", action);
        console.log("REQUEST PAYLOAD:", payload);

        const result = await apiPut(endpoint, payload);

        console.log(
          action === "accept" ? "ACCEPT SUCCESS:" : "REJECT SUCCESS:",
          result,
        );
      } catch (err) {
        console.log(
          action === "accept" ? "ACCEPT ERROR:" : "REJECT ERROR:",
          err?.response?.data ?? err?.message,
        );

        const errorMessage =
          err?.response?.data?.message ??
          err?.message ??
          "Không thể xử lý yêu cầu.";

        Alert.alert("Thông báo", String(errorMessage));
      } finally {
        processingRef.current = false;

        if (popupRef.current === popup) {
          closePopup();
        }

        setDecisionLoading(null);

        fetchUnreadCount();
      }
    },
    [closePopup, fetchUnreadCount],
  );

  const handleAccept = useCallback(() => {
    handleDecision("accept");
  }, [handleDecision]);

  const handleReject = useCallback(() => {
    handleDecision("reject");
  }, [handleDecision]);

  // ĐĂNG KÝ QUYỀN THÔNG BÁO
  useEffect(() => {
    const requestPermission = async () => {
      try {
        const permission = await Notifications.getPermissionsAsync();

        if (permission.status !== "granted") {
          await Notifications.requestPermissionsAsync();
        }
      } catch (error) {
        console.log("NOTIFICATION PERMISSION ERROR:", error?.message);
      }
    };

    requestPermission();
  }, []);

  // LẮNG NGHE WEBSOCKET
  useEffect(() => {
    console.log("NOTIFICATION PROVIDER MOUNTED");

    const unsubscribe = addWebSocketListener(async (data) => {
      if (!data) return;

      try {
        const [token, user] = await Promise.all([getToken(), getUser()]);

        if (!token || !user) {
          console.log("WS: USER CHƯA ĐĂNG NHẬP");
          return;
        }

        const type = getNotificationType(data);

        const notificationId = getNotificationId(data);

        const requestId = getRequestId(data);

        const technician = isTechnician(user);

        // KIỂM TRA NGƯỜI NHẬN NẾU BACKEND CÓ TRẢ VỀ
        const receiverId =
          data?.receiver_id ??
          data?.receiverId ??
          data?.recipient_id ??
          data?.recipientId ??
          null;

        if (receiverId != null && !sameId(receiverId, getUserId(user))) {
          console.log("WS: THÔNG BÁO KHÔNG THUỘC USER HIỆN TẠI");

          return;
        }

        // CHỐNG NHẬN TRÙNG THÔNG BÁO
        if (notificationId != null) {
          const key = [getUserId(user), type, notificationId].join(":");

          if (receivedNotificationIdsRef.current.has(key)) {
            console.log("WS: THÔNG BÁO BỊ TRÙNG");

            return;
          }

          receivedNotificationIdsRef.current.add(key);

          // Giới hạn bộ nhớ lưu ID
          if (receivedNotificationIdsRef.current.size > 500) {
            const firstKey = receivedNotificationIdsRef.current
              .values()
              .next().value;

            receivedNotificationIdsRef.current.delete(firstKey);
          }

          pendingNotificationIdsRef.current.add(String(notificationId));
        }

        // CẬP NHẬT DANH SÁCH THÔNG BÁO
        setNotifications((prev) => {
          if (notificationId == null) {
            return [data, ...prev];
          }

          return [
            data,
            ...prev.filter(
              (item) => !sameId(getNotificationId(item), notificationId),
            ),
          ];
        });

        // YÊU CẦU SỬA CHỮA MỚI
        if (type === "REQUEST_CREATED") {
          if (!technician) {
            console.log("KHÔNG HIỆN POPUP: USER KHÔNG PHẢI KỸ THUẬT VIÊN");
          } else if (requestId == null) {
            console.log("KHÔNG HIỆN POPUP: THIẾU ID REQUEST");
          } else if (popupRef.current || processingRef.current) {
            console.log("KHÔNG HIỆN POPUP: ĐANG XỬ LÝ YÊU CẦU KHÁC");
          } else {
            console.log("HIỂN THỊ POPUP YÊU CẦU MỚI");

            popupRef.current = data;

            deadlineRef.current = Date.now() + REQUEST_TIMEOUT * 1000;

            setCountdown(REQUEST_TIMEOUT);

            setDecisionLoading(null);

            setRequestPopup(data);
          }
        }

        // KHÁCH HÀNG HỦY YÊU CẦU
        if (type === "REQUEST_CANCEL") {
          const activeId = getRequestId(popupRef.current);

          if (popupRef.current && sameId(requestId, activeId)) {
            console.log("KHÁCH HÀNG ĐÃ HỦY YÊU CẦU");

            closePopup();
          }
        }

        // ĐỒNG BỘ THÔNG BÁO TỪ BACKEND
        fetchUnreadCount();

        // THÔNG BÁO HỆ THỐNG
        try {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: data.title ?? "Thông báo KingTech",

              body: data.body ?? "",

              sound: "default",

              data: {
                type,
                requestId,
                notificationId,
              },
            },

            trigger: null,
          });
        } catch (error) {
          console.log("SYSTEM NOTIFICATION ERROR:", error?.message);
        }
      } catch (error) {
        console.log("NOTIFICATION LISTENER ERROR:", error?.message);
      }
    });

    // Kết nối sau khi đã đăng ký listener
    initializeNotifications();

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, [closePopup, fetchUnreadCount, initializeNotifications]);

  // KẾT NỐI LẠI KHI QUAY VỀ ỨNG DỤNG
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        console.log("APP ACTIVE: CHECK WEBSOCKET");

        initializeNotifications();

        if (
          popupRef.current &&
          deadlineRef.current != null &&
          Date.now() >= deadlineRef.current
        ) {
          handleDecision("reject");
        }
      }
    });

    return () => subscription.remove();
  }, [initializeNotifications, handleDecision]);

  // ĐẾM NGƯỢC 60 GIÂY
  useEffect(() => {
    if (!requestPopup) return;

    const updateCountdown = () => {
      if (!deadlineRef.current) return;

      const remaining = Math.max(
        0,
        Math.ceil((deadlineRef.current - Date.now()) / 1000),
      );

      setCountdown(remaining);

      if (remaining === 0 && !processingRef.current) {
        console.log("REQUEST TIMEOUT: AUTO REJECT");

        handleDecision("reject", popupRef.current);
      }
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [requestPopup, handleDecision]);

  // ĐÁNH DẤU ĐÃ ĐỌC
  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((item) =>
        sameId(getNotificationId(item), id)
          ? {
              ...item,
              status_id: 1,
              statusId: 1,
            }
          : item,
      ),
    );
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        setNotifications,

        unreadCount,
        setUnreadCount,

        fetchUnreadCount,
        markAsRead,

        initializeNotifications,
        resetNotifications,
      }}
    >
      {children}

      <RequestPopup
        request={requestPopup}
        countdown={countdown}
        loading={decisionLoading}
        onAccept={handleAccept}
        onReject={handleReject}
      />
    </NotificationContext.Provider>
  );
};

// STYLES
const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingVertical: 24,
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15, 23, 42, 0.58)",
  },

  popup: {
    width: "100%",
    maxWidth: 430,
    backgroundColor: COLORS.white,
    borderRadius: 25,
    overflow: "hidden",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 15,
  },

  // HEADER
  popupHeader: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 19,
    paddingVertical: 21,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  headerIcon: {
    width: 55,
    height: 55,
    borderRadius: 17,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },

  headerContent: {
    flex: 1,
  },

  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 7,
    gap: 6,
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.white,
  },

  liveText: {
    fontSize: 9,
    color: COLORS.white,
    fontWeight: "900",
    letterSpacing: 1,
  },

  popupTitle: {
    fontSize: 19,
    color: COLORS.white,
    fontWeight: "900",
  },

  popupSubtitle: {
    fontSize: 11,
    color: "rgba(255,255,255,0.9)",
    marginTop: 5,
    lineHeight: 16,
  },

  // BODY
  popupBody: {
    paddingHorizontal: 19,
    paddingTop: 19,
  },

  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
    color: COLORS.secondary,
  },

  requestCode: {
    fontSize: 10,
    color: COLORS.primaryDark,
    fontWeight: "800",
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 11,
  },

  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginBottom: 3,
  },

  infoValue: {
    color: COLORS.heading,
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 17,
  },

  messageBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 11,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    marginTop: 2,
    marginBottom: 13,
  },

  messageText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.text,
  },

  // COUNTDOWN
  countdownBox: {
    padding: 13,
    borderRadius: 15,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 3,
  },

  countdownTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 11,
  },

  countdownLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  countdownTitle: {
    color: COLORS.heading,
    fontSize: 12,
    fontWeight: "800",
  },

  countdownNumber: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  countdownNumberText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: "900",
  },

  progressTrack: {
    width: "100%",
    height: 7,
    backgroundColor: COLORS.border,
    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
  },

  countdownDescription: {
    fontSize: 10,
    color: COLORS.secondary,
    lineHeight: 15,
    marginTop: 9,
  },

  // ACTIONS
  actions: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 19,
    paddingTop: 19,
  },

  rejectButton: {
    flex: 1,
    height: 49,
    borderRadius: 14,
    backgroundColor: COLORS.redLight,
    borderWidth: 1,
    borderColor: COLORS.redBorder,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },

  rejectText: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.red,
  },

  acceptButton: {
    flex: 1.3,
    height: 49,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },

  acceptText: {
    fontSize: 13,
    fontWeight: "900",
    color: COLORS.white,
  },

  disabledButton: {
    opacity: 0.6,
  },

  // FOOTER
  secureFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 15,
    marginTop: 3,
  },

  secureText: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: "600",
  },
});
