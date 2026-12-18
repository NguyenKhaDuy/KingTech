import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://10.0.2.2:8082";

let locationSubscription = null;
let lastSentTime = 0;

export const startTrackingLocation = async () => {
  try {
    // Xin quyền truy cập GPS
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      return;
    }

    // Kiểm tra GPS đã bật chưa
    const enabled = await Location.hasServicesEnabledAsync();

    if (!enabled) {
      return;
    }

    // Theo dõi vị trí liên tục
    locationSubscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 10000, // Cập nhật tối thiểu mỗi 10 giây trên Android
        distanceInterval: 10, // Di chuyển khoảng 10 mét mới cập nhật
      },
      async (location) => {
        const now = Date.now();

        // Giới hạn gửi API tối đa một lần mỗi 10 giây
        if (now - lastSentTime < 10000) return;

        lastSentTime = now;

        const { latitude, longitude } = location.coords;

        await updateTechnicianLocation(latitude, longitude);
      },
    );
  } catch (error) {
    console.log("Lỗi theo dõi GPS:", error);
  }
};

// Gửi vị trí lên Backend
const updateTechnicianLocation = async (latitude, longitude) => {
  try {
    const token = await AsyncStorage.getItem("token");

    const response = await fetch(
      `${API_BASE_URL}/api/technician/lat-long`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          latitude,
          longitude,
        }),
      },
    );

    if (!response.ok) {
      console.log("Không thể cập nhật vị trí:", response.status);
      return;
    }
  } catch (error) {
    console.log("Lỗi gửi vị trí:", error);
  }
};

// Dừng theo dõi GPS
export const stopTrackingLocation = () => {
  if (locationSubscription) {
    locationSubscription.remove();
    locationSubscription = null;
  }

  lastSentTime = 0;
};
