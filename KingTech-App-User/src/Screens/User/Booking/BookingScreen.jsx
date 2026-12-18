import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { File } from "expo-file-system";
import { Ionicons } from "@expo/vector-icons";
import { apiGet, apiUpload, getUser, getToken } from "../../../utils/api";

import {
  PHOTON_URL,
  COLORS,
  MAX_IMAGES,
  MAX_DESCRIPTION_LENGTH,
} from "../../../Components/User/Booking/bookingConstants";
import {
  getServiceId,
  normalizeAddress,
  formatAddress,
  formatDate,
  formatTime,
  startOfDay,
  calculateDistance,
} from "../../../Components/User/Booking/bookingUtils";

import RequestHeader from "../../../Components/User/Booking/RequestHeader";
import ServiceSelector from "../../../Components/User/Booking/ServiceSelector";
import AddressSection from "../../../Components/User/Booking/AddressSection";
import DateTimeSection from "../../../Components/User/Booking/DateTimeSection";
import DescriptionSection from "../../../Components/User/Booking/DescriptionSection";
import ImageSection from "../../../Components/User/Booking/ImageSection";
import SubmitButton from "../../../Components/User/Booking/SubmitButton";
import ServiceModal from "../../../Components/User/Booking/ServiceModal";
import AddressModal from "../../../Components/User/Booking/AddressModal";
import DatePickerModal from "../../../Components/User/Booking/DatePickerModal";
import TimePickerModal from "../../../Components/User/Booking/TimePickerModal";
import AppAlert from "../../../Components/User/Booking/AppAlert";

const getInitialSchedule = () => {
  const time = new Date();
  time.setMinutes(time.getMinutes() + 30);
  time.setSeconds(0, 0);
  const date = new Date(time);
  date.setHours(0, 0, 0, 0);
  return { date, time };
};

export default function CreateRequestScreen({ route, navigation }) {
  const params = route?.params || {};
  const [idCustomer, setIdCustomer] = useState(
    params.id_customer ?? params.idCustomer ?? null,
  );
  const [idTechnician, setIdTechnician] = useState(
    params.id_technician ?? params.idTechnician ?? null,
  );

  const mountedRef = useRef(false);
  const searchRequestRef = useRef(0);

  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [serviceLoading, setServiceLoading] = useState(false);
  const [serviceModalVisible, setServiceModalVisible] = useState(false);

  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [currentPosition, setCurrentPosition] = useState(null);
  const [addressResults, setAddressResults] = useState([]);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const initialSchedule = getInitialSchedule();
  const [scheduledDate, setScheduledDate] = useState(initialSchedule.date);
  const [scheduledTime, setScheduledTime] = useState(initialSchedule.time);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [dateDraft, setDateDraft] = useState(initialSchedule.date);
  const [calendarMonth, setCalendarMonth] = useState(
    new Date(
      initialSchedule.date.getFullYear(),
      initialSchedule.date.getMonth(),
      1,
    ),
  );
  const [timeDraft, setTimeDraft] = useState(initialSchedule.time);
  const [submitting, setSubmitting] = useState(false);
  const [appAlert, setAppAlert] = useState({
    visible: false,
    title: "",
    message: "",
    type: "info",
    buttons: [],
  });

  const showAppAlert = (title, message, buttons = [], type) => {
    const inferred =
      type ||
      (/thành công|đã lấy|hoàn tất/i.test(title)
        ? "success"
        : /lỗi|không thể|thất bại|thiếu|quá khứ|không hợp lệ|chưa cấp/i.test(
              title,
            )
          ? "error"
          : "info");
    setAppAlert({
      visible: true,
      title: String(title || ""),
      message: String(message || ""),
      type: inferred,
      buttons: buttons.length ? buttons : [{ text: "Đã hiểu" }],
    });
  };
  const closeAppAlert = () => setAppAlert((v) => ({ ...v, visible: false }));

  const navigateToRequestTab = () => {
    const refreshKey = Date.now();
    let nav = navigation;
    while (nav) {
      if ((nav.getState?.()?.routeNames || []).includes("Request")) {
        nav.navigate("Request", { refreshKey });
        return;
      }
      nav = nav.getParent?.();
    }
    navigation?.navigate?.("Request", { refreshKey });
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      searchRequestRef.current += 1;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const user = (await getUser()) || {};
        if (!active) return;
        const customer =
          params.id_customer ??
          params.idCustomer ??
          user.id_customer ??
          user.idCustomer ??
          user.id_user ??
          user.idUser ??
          null;
        const tech =
          params.id_technician ??
          params.idTechnician ??
          user.id_technician ??
          user.idTechnician ??
          null;
        if (customer != null && customer !== "") setIdCustomer(customer);
        if (tech != null && tech !== "") setIdTechnician(tech);
      } catch (e) {
        console.error("Lỗi đọc user:", e);
      }
    })();
    return () => {
      active = false;
    };
  }, [
    params.id_customer,
    params.idCustomer,
    params.id_technician,
    params.idTechnician,
  ]);

  const fetchServices = useCallback(async () => {
    setServiceLoading(true);
    try {
      const data = await apiGet("/service/all/");
      const list = Array.isArray(data)
        ? data
        : [data?.data, data?.content, data?.services, data?.result].find(
            Array.isArray,
          ) || [];
      if (mountedRef.current) setServices(list);
    } catch (e) {
      console.error("Lỗi tải dịch vụ:", e);
      if (mountedRef.current)
        showAppAlert(
          "Không tải được dịch vụ",
          e.message || "Không thể kết nối backend.",
        );
    } finally {
      if (mountedRef.current) setServiceLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const searchPhoton = async (keyword, requestId) => {
    const q = normalizeAddress(keyword);
    if (q.length < 3) return [];
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const query = new URLSearchParams({ q, limit: "10" });
      const response = await fetch(`${PHOTON_URL}?${query}`, {
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok)
        throw new Error(`Dịch vụ tìm địa chỉ trả về HTTP ${response.status}`);
      const data = await response.json();
      if (!mountedRef.current || requestId !== searchRequestRef.current)
        return [];
      const rows = (data.features || [])
        .map((feature, index) => {
          const c = feature?.geometry?.coordinates,
            p = feature?.properties || {};
          if (!Array.isArray(c) || c.length < 2) return null;
          const lon = Number(c[0]),
            lat = Number(c[1]);
          if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 ||
            lat > 90 ||
            lon < -180 ||
            lon > 180
          )
            return null;
          const country = String(p.country || "").toLowerCase(),
            code = String(p.countrycode || "").toLowerCase();
          const vietnam =
            code === "vn" ||
            country.includes("vietnam") ||
            country.includes("việt nam") ||
            country.includes("viet nam");
          if (country && !vietnam) return null;
          const name = formatAddress(p);
          if (!name) return null;
          return {
            id: `${p.osm_id ?? index}-${lat}-${lon}`,
            latitude: lat,
            longitude: lon,
            display_name: name,
            category: p.type || p.osm_value || "",
            distance: currentPosition
              ? calculateDistance(
                  currentPosition.latitude,
                  currentPosition.longitude,
                  lat,
                  lon,
                )
              : null,
          };
        })
        .filter(Boolean);
      if (currentPosition)
        rows.sort(
          (a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity),
        );
      return rows;
    } finally {
      clearTimeout(timeout);
    }
  };

  const handleSearchAddress = async () => {
    const keyword = normalizeAddress(address);
    if (keyword.length < 3)
      return showAppAlert("Thông báo", "Nhập địa chỉ ít nhất 3 ký tự.");
    const requestId = ++searchRequestRef.current;
    setLatitude(null);
    setLongitude(null);
    setAddressResults([]);
    setAddressModalVisible(false);
    setSearchLoading(true);
    try {
      let rows = await searchPhoton(keyword, requestId);
      if (!mountedRef.current || requestId !== searchRequestRef.current) return;
      if (!rows.length && !/viet\s*nam|việt nam/i.test(keyword))
        rows = await searchPhoton(`${keyword}, Vietnam`, requestId);
      if (!mountedRef.current || requestId !== searchRequestRef.current) return;
      setAddressResults(rows);
      setAddressModalVisible(true);
      if (!rows.length)
        showAppAlert(
          "Không tìm thấy địa chỉ",
          "Hãy thử nhập tên đường, phường/xã và tỉnh/thành phố.",
        );
    } catch (e) {
      if (!mountedRef.current || requestId !== searchRequestRef.current) return;
      showAppAlert(
        "Lỗi tìm địa chỉ",
        e.name === "AbortError"
          ? "Yêu cầu tìm địa chỉ quá thời gian."
          : e.message || "Không thể kết nối dịch vụ.",
      );
    } finally {
      if (mountedRef.current && requestId === searchRequestRef.current)
        setSearchLoading(false);
    }
  };

  const handleAddressChange = (value) => {
    searchRequestRef.current += 1;
    setAddress(value);
    setLatitude(null);
    setLongitude(null);
    setAddressResults([]);
    setAddressModalVisible(false);
    setSearchLoading(false);
  };
  const handleSelectAddress = (item) => {
    const lat = Number(item.latitude),
      lon = Number(item.longitude);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    )
      return showAppAlert("Lỗi", "Địa chỉ không có tọa độ hợp lệ.");
    setAddress(item.display_name);
    setLatitude(lat);
    setLongitude(lon);
    setAddressModalVisible(false);
  };

  const handleGetCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted")
        return showAppAlert(
          "Chưa cấp quyền",
          "Hãy cấp quyền vị trí cho ứng dụng trong phần cài đặt.",
        );
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const lat = position.coords.latitude,
        lon = position.coords.longitude;
      if (!Number.isFinite(lat) || !Number.isFinite(lon))
        throw new Error("GPS trả về tọa độ không hợp lệ.");
      if (!mountedRef.current) return;
      setCurrentPosition({ latitude: lat, longitude: lon });
      let resolved = "";
      try {
        const places = await Location.reverseGeocodeAsync({
          latitude: lat,
          longitude: lon,
        });
        if (places?.length) {
          const p = places[0];
          resolved = [
            p.name,
            p.street,
            p.district,
            p.subregion,
            p.city,
            p.region,
            p.country,
          ]
            .filter(Boolean)
            .filter((v, i, a) => a.indexOf(v) === i)
            .join(", ");
        }
      } catch (e) {
        console.warn("Expo reverse geocoding:", e);
      }
      if (!resolved) {
        try {
          const query = new URLSearchParams({
            lat: String(lat),
            lon: String(lon),
            limit: "1",
          });
          const response = await fetch(`${PHOTON_URL}reverse?${query}`);
          if (response.ok) {
            const data = await response.json();
            if (data.features?.[0])
              resolved = formatAddress(data.features[0].properties || {});
          }
        } catch (e) {
          console.warn("Photon reverse geocoding:", e);
        }
      }
      if (!mountedRef.current) return;
      searchRequestRef.current += 1;
      setAddress(resolved || `${lat.toFixed(6)}, ${lon.toFixed(6)}`);
      setLatitude(lat);
      setLongitude(lon);
      setAddressResults([]);
      setAddressModalVisible(false);
      setSearchLoading(false);
      showAppAlert(
        resolved ? "Đã cập nhật vị trí" : "Đã lấy tọa độ",
        resolved
          ? "Địa chỉ và tọa độ hiện tại đã được cập nhật."
          : "Đã lấy GPS nhưng chưa tìm được địa chỉ. Bạn vẫn có thể gửi tọa độ.",
      );
    } catch (e) {
      if (mountedRef.current)
        showAppAlert(
          "Không lấy được vị trí",
          e.message || "Hãy bật GPS và kiểm tra quyền truy cập vị trí.",
        );
    } finally {
      if (mountedRef.current) setLocationLoading(false);
    }
  };

  const appendImages = (assets) => {
    const available = MAX_IMAGES - images.length;
    if (available <= 0)
      return showAppAlert(
        "Giới hạn ảnh",
        `Chỉ được chọn tối đa ${MAX_IMAGES} ảnh.`,
      );
    const next = assets.slice(0, available).map((asset, index) => ({
      uri: asset.uri,
      name: asset.fileName || `request_${Date.now()}_${index}.jpg`,
      type: asset.mimeType || "image/jpeg",
    }));
    setImages((old) => [...old, ...next.slice(0, MAX_IMAGES - old.length)]);
    if (assets.length > available)
      showAppAlert(
        "Giới hạn ảnh",
        `Bạn chỉ có thể đính kèm tối đa ${MAX_IMAGES} ảnh.`,
      );
  };
  const handlePickImages = async () => {
    if (images.length >= MAX_IMAGES)
      return showAppAlert("Thông báo", `Tối đa ${MAX_IMAGES} ảnh.`);
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted)
        return showAppAlert(
          "Chưa cấp quyền",
          "Vui lòng cho phép ứng dụng truy cập thư viện ảnh.",
        );
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: true,
        selectionLimit: MAX_IMAGES - images.length,
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.length)
        appendImages(result.assets);
    } catch (e) {
      console.error(e);
      showAppAlert("Lỗi", "Không thể mở thư viện ảnh.");
    }
  };
  const handleTakePhoto = async () => {
    if (images.length >= MAX_IMAGES)
      return showAppAlert("Thông báo", `Tối đa ${MAX_IMAGES} ảnh.`);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted)
        return showAppAlert(
          "Chưa cấp quyền",
          "Vui lòng cho phép ứng dụng sử dụng camera.",
        );
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        quality: 0.8,
      });
      if (!result.canceled && result.assets?.length)
        appendImages(result.assets.slice(0, 1));
    } catch (e) {
      console.error(e);
      showAppAlert("Lỗi", "Không thể mở camera.");
    }
  };

  const openDatePicker = () => {
    const d = new Date(scheduledDate);
    setDateDraft(d);
    setCalendarMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setShowTimePicker(false);
    setShowDatePicker(true);
  };
  const openTimePicker = () => {
    setTimeDraft(new Date(scheduledTime));
    setShowDatePicker(false);
    setShowTimePicker(true);
  };
  const selectCalendarDay = (day) => {
    if (!day) return;
    const d = new Date(
      calendarMonth.getFullYear(),
      calendarMonth.getMonth(),
      day,
    );
    if (startOfDay(d) < startOfDay(new Date())) return;
    setDateDraft(d);
  };
  const changeCalendarMonth = (amount) =>
    setCalendarMonth((current) => {
      const next = new Date(
        current.getFullYear(),
        current.getMonth() + amount,
        1,
      );
      const first = new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1,
      );
      return next < first ? current : next;
    });
  const confirmDate = () => {
    if (startOfDay(dateDraft) < startOfDay(new Date()))
      return showAppAlert(
        "Ngày không hợp lệ",
        "Không được chọn ngày trong quá khứ.",
      );
    setScheduledDate(new Date(dateDraft));
    setShowDatePicker(false);
  };
  const changeTimePart = (part, amount) =>
    setTimeDraft((current) => {
      const next = new Date(current);
      if (part === "hour") next.setHours(next.getHours() + amount);
      else next.setMinutes(next.getMinutes() + amount);
      next.setSeconds(0, 0);
      return next;
    });
  const confirmTime = () => {
    const next = new Date(scheduledTime);
    next.setHours(timeDraft.getHours(), timeDraft.getMinutes(), 0, 0);
    const dateTime = new Date(scheduledDate);
    dateTime.setHours(next.getHours(), next.getMinutes(), 0, 0);
    if (dateTime.getTime() < Date.now())
      return showAppAlert(
        "Thời gian không hợp lệ",
        "Vui lòng chọn thời gian hiện tại hoặc trong tương lai.",
      );
    setScheduledTime(next);
    setShowTimePicker(false);
  };

  const resetBookingForm = () => {
    const initial = getInitialSchedule();
    searchRequestRef.current += 1;
    setSelectedService(null);
    setAddress("");
    setLatitude(null);
    setLongitude(null);
    setCurrentPosition(null);
    setAddressResults([]);
    setAddressModalVisible(false);
    setSearchLoading(false);
    setLocationLoading(false);
    setDescription("");
    setImages([]);
    setScheduledDate(initial.date);
    setScheduledTime(initial.time);
    setDateDraft(initial.date);
    setCalendarMonth(
      new Date(initial.date.getFullYear(), initial.date.getMonth(), 1),
    );
    setTimeDraft(initial.time);
    setServiceModalVisible(false);
    setShowDatePicker(false);
    setShowTimePicker(false);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (idCustomer == null || idCustomer === "")
      return showAppAlert(
        "Thiếu thông tin",
        "Không tìm thấy ID khách hàng. Hãy kiểm tra dữ liệu đăng nhập.",
      );
    if (!selectedService)
      return showAppAlert("Thông báo", "Vui lòng chọn dịch vụ.");
    const serviceId = getServiceId(selectedService);
    if (serviceId == null || serviceId === "")
      return showAppAlert("Lỗi dữ liệu", "Dịch vụ không có ID hợp lệ.");
    if (!address.trim())
      return showAppAlert("Thông báo", "Vui lòng nhập địa chỉ.");
    if (
      latitude == null ||
      longitude == null ||
      !Number.isFinite(Number(latitude)) ||
      !Number.isFinite(Number(longitude))
    )
      return showAppAlert(
        "Thiếu tọa độ",
        "Bạn phải tìm địa chỉ và chọn một kết quả, hoặc sử dụng GPS hiện tại.",
      );
    if (
      Number(latitude) < -90 ||
      Number(latitude) > 90 ||
      Number(longitude) < -180 ||
      Number(longitude) > 180
    )
      return showAppAlert(
        "Lỗi tọa độ",
        "Latitude hoặc longitude không hợp lệ.",
      );
    if (!description.trim())
      return showAppAlert("Thông báo", "Vui lòng nhập mô tả yêu cầu.");
    if (description.trim().length > MAX_DESCRIPTION_LENGTH)
      return showAppAlert(
        "Mô tả quá dài",
        `Mô tả tối đa ${MAX_DESCRIPTION_LENGTH} ký tự.`,
      );
    const dateTime = new Date(scheduledDate);
    dateTime.setHours(
      scheduledTime.getHours(),
      scheduledTime.getMinutes(),
      0,
      0,
    );
    if (dateTime.getTime() < Date.now())
      return showAppAlert(
        "Thời gian không hợp lệ",
        "Vui lòng chọn thời gian hiện tại hoặc trong tương lai.",
      );

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("id_service", String(serviceId));
      formData.append("id_customer", String(idCustomer));
      formData.append("location", address.trim());
      formData.append("latitude", String(latitude));
      formData.append("longitude", String(longitude));
      formData.append("description", description.trim());
      formData.append("scheduled_date", formatDate(scheduledDate));
      formData.append("scheduled_time", formatTime(scheduledTime));
      if (idTechnician != null && idTechnician !== "")
        formData.append("id_technician", String(idTechnician));
      images.forEach((img, index) => {
        if (!img?.uri)
          throw new Error(`Ảnh thứ ${index + 1} không có URI hợp lệ.`);
        const imageFile = new File(img.uri);
        if (!imageFile.exists)
          throw new Error(`Không tìm thấy ảnh thứ ${index + 1}.`);
        formData.append(
          "imageRequest",
          imageFile,
          img.name || `request_${Date.now()}_${index}.jpg`,
        );
      });
      const token = await getToken();
      if (!token)
        throw new Error("Không tìm thấy token. Vui lòng đăng nhập lại.");
      const result = await apiUpload("/customer/request/", formData, "post");
      if (result?.success === false || result?.error === true)
        throw new Error(result?.message || "Tạo yêu cầu thất bại.");
      resetBookingForm();
      showAppAlert(
        "Đặt yêu cầu thành công",
        "Yêu cầu dịch vụ đã được gửi. Biểu mẫu đã được làm mới.",
        [
          { text: "Đặt yêu cầu mới" },
          { text: "Xem yêu cầu", onPress: navigateToRequestTab },
        ],
        "success",
      );
    } catch (e) {
      console.error("[BOOKING ERROR]", {
        message: e.message,
        code: e.code,
        status: e.response?.status,
        data: e.response?.data,
      });
      if (!e.response)
        showAppAlert(
          "Chưa xác nhận được kết quả",
          "Máy chủ có thể đã tiếp nhận yêu cầu. Vui lòng kiểm tra danh sách yêu cầu trước khi đặt lại.",
          [
            { text: "Đóng" },
            { text: "Xem yêu cầu", onPress: navigateToRequestTab },
          ],
          "info",
        );
      else
        showAppAlert(
          "Không thể gửi yêu cầu",
          e.response?.data?.message || e.message || "Đặt yêu cầu thất bại.",
        );
    } finally {
      if (mountedRef.current) setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        style={s.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={s.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <RequestHeader onBack={() => navigation?.goBack?.()} />
          <View style={s.intro}>
            <View style={s.introIcon}>
              <Ionicons
                name="calendar-outline"
                size={22}
                color={COLORS.primary}
              />
            </View>
            <View style={s.introCopy}>
              <Text style={s.introTitle}>Thông tin đặt lịch</Text>
              <Text style={s.introSub}>
                Điền thông tin để KingTech kết nối bạn với kỹ thuật viên phù
                hợp.
              </Text>
            </View>
          </View>
          <ServiceSelector
            selectedService={selectedService}
            onPress={() => setServiceModalVisible(true)}
          />
          <AddressSection
            address={address}
            onAddressChange={handleAddressChange}
            onSearch={handleSearchAddress}
            searchLoading={searchLoading}
            onGetLocation={handleGetCurrentLocation}
            locationLoading={locationLoading}
            latitude={latitude}
            longitude={longitude}
          />
          <DateTimeSection
            date={scheduledDate}
            time={scheduledTime}
            onPickDate={openDatePicker}
            onPickTime={openTimePicker}
          />
          <DescriptionSection value={description} onChange={setDescription} />
          <ImageSection
            images={images}
            onPick={handlePickImages}
            onCamera={handleTakePhoto}
            onRemove={(index) =>
              setImages((old) => old.filter((_, i) => i !== index))
            }
          />
          <SubmitButton loading={submitting} onPress={handleSubmit} />
          <Text style={s.footer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={13}
              color={COLORS.success}
            />{" "}
            Thông tin của bạn được sử dụng để xử lý yêu cầu dịch vụ.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      <ServiceModal
        visible={serviceModalVisible}
        services={services}
        selectedService={selectedService}
        loading={serviceLoading}
        onClose={() => setServiceModalVisible(false)}
        onSelect={(item) => {
          setSelectedService(item);
          setServiceModalVisible(false);
        }}
        onReload={fetchServices}
      />
      <AddressModal
        visible={addressModalVisible}
        results={addressResults}
        onClose={() => setAddressModalVisible(false)}
        onSelect={handleSelectAddress}
      />
      <DatePickerModal
        visible={showDatePicker}
        dateDraft={dateDraft}
        calendarMonth={calendarMonth}
        onClose={() => setShowDatePicker(false)}
        onChangeDay={selectCalendarDay}
        onChangeMonth={changeCalendarMonth}
        onConfirm={confirmDate}
      />
      <TimePickerModal
        visible={showTimePicker}
        timeDraft={timeDraft}
        onClose={() => setShowTimePicker(false)}
        onChangePart={changeTimePart}
        onConfirm={confirmTime}
      />
      <AppAlert alert={appAlert} onClose={closeAppAlert} />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  container: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 0 },
  intro: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7ED",
    borderColor: "#FFEDD5",
    borderWidth: 1,
    borderRadius: 17,
    padding: 14,
    paddingBottom: 0,
    marginBottom: 0,
  },
  introIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  introCopy: { flex: 1 , paddingBottom: 14},
  introTitle: { color: COLORS.heading, fontSize: 15, fontWeight: "800" },
  introSub: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  footer: {
    color: COLORS.secondary,
    fontSize: 11,
    textAlign: "center",
    marginTop: 18,
  },
});
