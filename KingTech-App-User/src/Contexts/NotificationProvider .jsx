import React, {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Notifications from "expo-notifications";
import { addWebSocketListener } from "../utils/stompClient";
import { apiGet, apiPut, getToken, getUser, getUserId } from "../utils/api";

export const NotificationContext = createContext();

const POPUP_SECONDS = 60;

const getNotificationId = (item) =>
  item?.id_notify ?? item?.idNotify ?? item?.id ?? null;

const countUnread = (items) =>
  (Array.isArray(items) ? items : []).filter(
    (item) => Number(item?.status_id ?? item?.statusId) !== 1,
  ).length;

const isTechnician = (user) => {
  const roles = user?.roles ?? user?.role ?? [];
  const roleList = Array.isArray(roles) ? roles : [roles];
  return roleList.some((role) => {
    const value = String(
      role?.name ?? role?.authority ?? role ?? "",
    ).toUpperCase();
    return value.includes("TECHNICIAN");
  });
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [requestPopup, setRequestPopup] = useState(null);
  const [countdown, setCountdown] = useState(POPUP_SECONDS);

  const timerRef = useRef(null);
  const popupRef = useRef(null);
  const processingRef = useRef(false);
  const mountedRef = useRef(true);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const closePopup = useCallback(() => {
    clearTimer();
    popupRef.current = null;
    setRequestPopup(null);
  }, [clearTimer]);

  const fetchUnreadCount = useCallback(async () => {
    try {
      const [token, userId] = await Promise.all([getToken(), getUserId()]);
      if (!token || !userId) {
        if (mountedRef.current) setUnreadCount(0);
        return;
      }

      const response = await apiGet(
        `/user/notification/id_user=${encodeURIComponent(userId)}`,
      );
      const list = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
          ? response
          : [];

      if (mountedRef.current) setUnreadCount(countUnread(list));
    } catch (error) {
      console.log("Unread count error:", error?.response?.data ?? error);
    }
  }, []);

  const sendRequestDecision = useCallback(
    async (accept, popup = popupRef.current) => {
      if (!popup || processingRef.current) return;
      processingRef.current = true;
      closePopup();

      try {
        const [token, user] = await Promise.all([getToken(), getUser()]);
        const technicianId =
          user?.id_user ??
          user?.idUser ??
          user?.id_technician ??
          user?.idTechnician;
        const requestId = popup?.id_request ?? popup?.idRequest;

        if (!token || !technicianId || !requestId) {
          throw new Error("Thiếu thông tin đăng nhập hoặc mã yêu cầu");
        }

        const url = accept
          ? "/technician/accept-request/"
          : "/technician/refuse-request/";

        const response = await apiPut(url, {
          id_technician: technicianId,
          id_request: requestId,
        });

      } catch (error) {
        console.log(
          accept ? "ACCEPT ERROR:" : "REJECT ERROR:",
          error?.response?.data ?? error,
        );
      } finally {
        processingRef.current = false;
      }
    },
    [closePopup],
  );

  const handleAccept = useCallback(
    () => sendRequestDecision(true),
    [sendRequestDecision],
  );
  const handleReject = useCallback(
    () => sendRequestDecision(false),
    [sendRequestDecision],
  );

  useEffect(() => {
    mountedRef.current = true;
    fetchUnreadCount();
    return () => {
      mountedRef.current = false;
    };
  }, [fetchUnreadCount]);

  useEffect(() => {
    const unsubscribe = addWebSocketListener(async (data) => {
      if (!data || typeof data !== "object") return;

      // Danh sách WebSocket là dữ liệu tạm; số chưa đọc lấy từ API làm nguồn chuẩn.
      setNotifications((prev) => [data, ...prev]);
      fetchUnreadCount();

      if (data.type === "REQUEST_CANCEL") {
        const cancelledId = data.id_request ?? data.idRequest;
        const currentId =
          popupRef.current?.id_request ?? popupRef.current?.idRequest;
        if (!cancelledId || String(cancelledId) === String(currentId)) {
          closePopup();
        }
      }

      if (data.type === "REQUEST_CREATED") {
        try {
          const user = await getUser();
          if (
            isTechnician(user) &&
            !popupRef.current &&
            !processingRef.current
          ) {
            popupRef.current = data;
            setRequestPopup(data);
            setCountdown(POPUP_SECONDS);
          }
        } catch (error) {
          console.log("Check technician role error:", error);
        }
      }

      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: String(data.title ?? "Thông báo KingTech"),
            body: String(data.body ?? data.content ?? ""),
          },
          trigger: null,
        });
      } catch (error) {
        console.log("System notification error:", error);
      }
    });

    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [closePopup, fetchUnreadCount]);

  useEffect(() => {
    clearTimer();
    if (!requestPopup) return;

    setCountdown(POPUP_SECONDS);
    timerRef.current = setInterval(() => {
      setCountdown((remaining) => Math.max(0, remaining - 1));
    }, 1000);

    return clearTimer;
  }, [requestPopup, clearTimer]);

  useEffect(() => {
    if (requestPopup && countdown === 0) {
      sendRequestDecision(false, requestPopup);
    }
  }, [countdown, requestPopup, sendRequestDecision]);

  const markAsRead = useCallback(
    (id) => {
      setNotifications((prev) =>
        prev.map((item) =>
          String(getNotificationId(item)) === String(id)
            ? { ...item, status_id: 1 }
            : item,
        ),
      );
      // API vẫn là nguồn chuẩn. Gọi lại sau khi màn hình chi tiết cập nhật trạng thái.
      fetchUnreadCount();
    },
    [fetchUnreadCount],
  );

  useEffect(() => () => clearTimer(), [clearTimer]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        setNotifications,
        unreadCount,
        setUnreadCount,
        fetchUnreadCount,
        markAsRead,
      }}
    >
      {children}

      {requestPopup && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
            elevation: 10,
          }}
        >
          <View
            style={{
              width: "85%",
              backgroundColor: "#fff",
              padding: 20,
              borderRadius: 16,
              shadowColor: "#000",
              shadowOpacity: 0.2,
              shadowRadius: 10,
              elevation: 5,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <Ionicons
                name="notifications-outline"
                size={20}
                color="#FFD700"
              />
              <Text
                style={{
                  fontWeight: "bold",
                  fontSize: 16,
                  marginLeft: 6,
                  flex: 1,
                }}
              >
                {requestPopup.title}
              </Text>
            </View>

            <Text style={{ color: "#555", marginBottom: 10 }}>
              {requestPopup.body ?? requestPopup.content}
            </Text>

            <Text style={{ color: "#e53935", marginBottom: 15 }}>
              Tự đóng sau {countdown}s
            </Text>

            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <TouchableOpacity
                onPress={handleReject}
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 12,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: "#ccc",
                  marginRight: 8,
                  backgroundColor: "#f5f5f5",
                }}
              >
                <Ionicons name="close-circle-outline" size={18} color="#666" />
                <Text
                  style={{ marginLeft: 6, color: "#333", fontWeight: "500" }}
                >
                  Từ chối
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleAccept}
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 12,
                  borderRadius: 10,
                  backgroundColor: "#ff6600",
                }}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color="#fff"
                />
                <Text
                  style={{ marginLeft: 6, color: "#fff", fontWeight: "600" }}
                >
                  Chấp nhận
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </NotificationContext.Provider>
  );
};
