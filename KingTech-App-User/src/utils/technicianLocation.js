import * as Location from "expo-location";
import { apiPost, getToken } from "./api";


const UPDATE_INTERVAL = 10000;
const DISTANCE_INTERVAL = 10;

let locationSubscription = null;
let lastSentTime = 0;
let isStarting = false;
let isSending = false;
let trackingEnabled = false;

export const startTrackingLocation = async () => {
  // Tránh tạo nhiều GPS listener cùng lúc
  if (locationSubscription || isStarting) {
    return;
  }

  isStarting = true;
  trackingEnabled = true;

  try {
    // Kiểm tra đăng nhập
    const token = await getToken();

    if (!token) {
      trackingEnabled = false;
      return;
    }

    // Xin quyền GPS
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      trackingEnabled = false;
      return;
    }

    // Kiểm tra GPS đã bật chưa
    const enabled = await Location.hasServicesEnabledAsync();

    if (!enabled) {
      trackingEnabled = false;
      return;
    }

    if (!trackingEnabled) return;

    // Theo dõi vị trí liên tục
    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: UPDATE_INTERVAL,
        distanceInterval: DISTANCE_INTERVAL,
      },
      async (location) => {
        if (!trackingEnabled) return;

        const now = Date.now();

        // Giới hạn tối đa một request mỗi 10 giây
        if (now - lastSentTime < UPDATE_INTERVAL) {
          return;
        }

        // Không gửi nhiều request đồng thời
        if (isSending) return;

        const { latitude, longitude } = location.coords;

        await updateTechnicianLocation(latitude, longitude);
      },
    );

    // Nếu đã dừng trong lúc chờ đăng ký GPS
    if (!trackingEnabled) {
      subscription.remove();
      return;
    }

    locationSubscription = subscription;
  } catch (error) {
    trackingEnabled = false;
  } finally {
    isStarting = false;
  }
};

const updateTechnicianLocation = async (latitude, longitude) => {
  if (!trackingEnabled || isSending) return;

  isSending = true;

  try {
    // apiPost tự thêm Bearer Token
    await apiPost("/technician/lat-long", {
      latitude,
      longitude,
    });

    lastSentTime = Date.now();
  } catch (error) {
    console.log("Lỗi gửi vị trí:", error.response?.data || error.message);
  } finally {
    isSending = false;
  }
};

export const stopTrackingLocation = () => {
  trackingEnabled = false;

  if (locationSubscription) {
    locationSubscription.remove();
    locationSubscription = null;
  }

  lastSentTime = 0;
};
