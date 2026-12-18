import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Linking,
  RefreshControl,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";

import { apiGet, getToken } from "../../../utils/api";

const C = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  background: "#F4F6FA",
  white: "#FFFFFF",
  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E8EDF4",
  green: "#16A36A",
  red: "#DC2626",
};

const safeText = (value, fallback = "Chưa cập nhật") => {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }
  return String(value);
};

const getPayload = (response) => {
  const data = response?.data;
  return data?.data ?? data ?? response;
};

const formatDate = (date) => {
  if (!date) return "Chưa cập nhật";

  if (Array.isArray(date)) {
    const [year, month, day] = date;
    return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
  }

  const value = String(date);

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-");
    return `${day}/${month}/${year}`;
  }

  if (/^\d{2}-\d{2}-\d{4}$/.test(value)) {
    return value.replace(/-/g, "/");
  }

  return value;
};

const formatTime = (time) => {
  if (!time) return "Chưa cập nhật";

  if (Array.isArray(time)) {
    const [hour, minute] = time;
    return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  }

  return String(time).slice(0, 5);
};

const formatDateTime = (value) => {
  if (!value) return "Chưa cập nhật";

  if (Array.isArray(value)) {
    const [year, month, day, hour = 0, minute = 0, second = 0] = value;

    return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year} ${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:${String(second).padStart(2, "0")}`;
  }

  const text = String(value);

  const match = text.match(
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/,
  );

  if (match) {
    return `${match[3]}/${match[2]}/${match[1]} ${match[4]}:${match[5]}:${match[6] || "00"}`;
  }

  return text;
};

const getImageUri = (image) => {
  if (!image) return null;

  if (typeof image === "object") {
    image =
      image.image ||
      image.imageBase64 ||
      image.url ||
      image.image_url ||
      image.base64;
  }

  if (typeof image !== "string" || !image.trim()) {
    return null;
  }

  const value = image.trim();

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("file://") ||
    value.startsWith("content://") ||
    value.startsWith("data:")
  ) {
    return value;
  }

  return `data:image/jpeg;base64,${value}`;
};

const getStatusInfo = (value) => {
  const status = String(value ?? "")
    .trim()
    .toUpperCase();

  const statuses = {
    6: {
      label: "Đã nhận",
      color: "#2563EB",
      background: "#EFF6FF",
      icon: "checkmark-circle-outline",
    },
    RECEIVED: {
      label: "Đã nhận",
      color: "#2563EB",
      background: "#EFF6FF",
      icon: "checkmark-circle-outline",
    },
    ASSIGNED: {
      label: "Đã nhận",
      color: "#2563EB",
      background: "#EFF6FF",
      icon: "checkmark-circle-outline",
    },
    7: {
      label: "Đang thực hiện",
      color: "#D97706",
      background: "#FFF7ED",
      icon: "construct-outline",
    },
    RECEIVING: {
      label: "Đang thực hiện",
      color: "#D97706",
      background: "#FFF7ED",
      icon: "construct-outline",
    },
    IN_PROGRESS: {
      label: "Đang thực hiện",
      color: "#D97706",
      background: "#FFF7ED",
      icon: "construct-outline",
    },
    8: {
      label: "Hoàn thành",
      color: "#16A36A",
      background: "#E7F8EF",
      icon: "checkmark-done-circle-outline",
    },
    COMPLETED: {
      label: "Hoàn thành",
      color: "#16A36A",
      background: "#E7F8EF",
      icon: "checkmark-done-circle-outline",
    },
    14: {
      label: "Đã hủy",
      color: "#DC2626",
      background: "#FEE2E2",
      icon: "close-circle-outline",
    },
    CANCEL: {
      label: "Đã hủy",
      color: "#DC2626",
      background: "#FEE2E2",
      icon: "close-circle-outline",
    },
    CANCELLED: {
      label: "Đã hủy",
      color: "#DC2626",
      background: "#FEE2E2",
      icon: "close-circle-outline",
    },
    CANCELED: {
      label: "Đã hủy",
      color: "#DC2626",
      background: "#FEE2E2",
      icon: "close-circle-outline",
    },
    NEW_JOB: {
      label: "Đơn mới",
      color: "#2563EB",
      background: "#EFF6FF",
      icon: "document-text-outline",
    },
  };

  return (
    statuses[status] || {
      label: value ? String(value) : "Không xác định",
      color: "#64748B",
      background: "#F1F5F9",
      icon: "help-circle-outline",
    }
  );
};

const SectionHeader = ({ icon, title, right }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionIcon}>
      <Ionicons name={icon} size={19} color={C.primary} />
    </View>

    <Text style={styles.sectionTitle}>{title}</Text>

    {right}
  </View>
);

const InfoRow = ({ label, value, valueColor }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>

    <Text style={[styles.infoValue, valueColor ? { color: valueColor } : null]}>
      {safeText(value)}
    </Text>
  </View>
);

const Separator = () => <View style={styles.separator} />;

const DetailCard = ({ children }) => (
  <View style={styles.card}>{children}</View>
);

const EmptyValue = ({ icon, text }) => (
  <View style={styles.emptyValue}>
    <Ionicons name={icon} size={19} color={C.muted} />
    <Text style={styles.emptyValueText}>{text}</Text>
  </View>
);

export default function RequestTechDetailScreen({ route, navigation }) {
  const orderId =
    route?.params?.orderId || route?.params?.id_request || route?.params?.id;

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchRequest = useCallback(
    async (isRefresh = false) => {
      try {
        if (!orderId) {
          setError("Không tìm thấy mã đơn hàng.");
          return;
        }

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const token = await getToken();

        if (!token) {
          throw new Error(
            "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          );
        }

        const url = `/request/id=${encodeURIComponent(String(orderId))}`;

        let response;

        try {
          response = await apiGet(url);
        } catch (apiError) {
          const status = apiError?.response?.status;
          const serverData = apiError?.response?.data;

          if (status === 401) {
            throw new Error("Phiên đăng nhập không hợp lệ hoặc đã hết hạn.");
          }

          if (status === 403) {
            throw new Error("Bạn không có quyền xem đơn hàng này.");
          }

          throw new Error(
            serverData?.message ||
              serverData?.error ||
              (typeof serverData === "string" ? serverData : null) ||
              apiError?.message ||
              "Không thể tải đơn hàng.",
          );
        }

        const result = getPayload(response);

        const data = Array.isArray(result) ? result[0] : result;

        if (!data || typeof data !== "object" || Array.isArray(data)) {
          throw new Error(
            response?.message || "Không tìm thấy dữ liệu đơn hàng.",
          );
        }

        setRequest(data);
      } catch (err) {
        setError(err?.message || "Đã xảy ra lỗi khi tải dữ liệu.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [orderId],
  );

  useFocusEffect(
    useCallback(() => {
      fetchRequest();
    }, [fetchRequest]),
  );

  const handleCall = async () => {
    const phone =
      request?.customer?.phone_number ||
      request?.customer?.phone ||
      request?.customer?.phoneNumber;

    if (!phone) return;

    try {
      await Linking.openURL(`tel:${phone}`);
    } catch (err) {
      console.log("CALL CUSTOMER ERROR:", err);
    }
  };

  const handleOpenMap = async () => {
    const address = request?.location;

    if (!address) return;

    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

    try {
      await Linking.openURL(url);
    } catch (err) {
      console.log("OPEN MAP ERROR:", err);
    }
  };

  const customer = request?.customer || {};

  // Giữ tương thích với tên trường DTO backend.
  const technician =
    request?.technicicanDTO ||
    request?.technicianDTO ||
    request?.technician ||
    {};

  const invoice = request?.invoices || {};

  const customerName =
    customer?.full_name || customer?.name || customer?.fullName;

  const phoneNumber =
    customer?.phone_number || customer?.phone || customer?.phoneNumber;

  const serviceName =
    request?.name_service ||
    request?.service?.name_service ||
    request?.service?.name;

  const scheduledDate = request?.scheduled_date;
  const scheduledTime = request?.scheduled_time;
  const address = request?.location;
  const description = request?.description;

  const images = Array.isArray(request?.image_request)
    ? request.image_request
    : [];

  const status = getStatusInfo(
    request?.status_code ?? request?.id_status ?? request?.status,
  );

  const technicianName =
    technician?.full_name || technician?.name || technician?.fullName;

  const technicianPhone = technician?.phone_number || technician?.phone;

  const hasInvoice = request?.invoices && typeof request.invoices === "object";

  if (loading && !request) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <StatusBar barStyle="dark-content" backgroundColor={C.background} />

        <View style={styles.loadingIcon}>
          <Ionicons name="document-text-outline" size={32} color={C.primary} />
        </View>

        <ActivityIndicator size="large" color={C.primary} />

        <Text style={styles.loadingTitle}>Đang tải chi tiết đơn hàng</Text>

        <Text style={styles.loadingDescription}>
          Vui lòng chờ trong giây lát...
        </Text>
      </SafeAreaView>
    );
  }

  if (error && !request) {
    return (
      <SafeAreaView style={styles.centerScreen}>
        <StatusBar barStyle="dark-content" backgroundColor={C.background} />

        <View style={styles.errorIcon}>
          <Ionicons name="alert-circle-outline" size={42} color={C.red} />
        </View>

        <Text style={styles.errorTitle}>Không thể tải đơn hàng</Text>

        <Text style={styles.errorDescription}>{error}</Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => fetchRequest()}
          activeOpacity={0.8}
        >
          <Ionicons name="refresh" size={18} color="#fff" />
          <Text style={styles.retryText}>Thử lại</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backText}>Quay lại</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!request) return null;

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Chi tiết đơn hàng</Text>

          <Text style={styles.headerSubtitle}>
            Quản lý thông tin yêu cầu sửa chữa
          </Text>
        </View>

        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => fetchRequest(true)}
          disabled={refreshing}
        >
          <Ionicons name="refresh-outline" size={21} color={C.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchRequest(true)}
            colors={[C.primary]}
            tintColor={C.primary}
          />
        }
      >

        <View style={styles.statusCard}>
          <View style={styles.statusTop}>
            <View style={styles.statusIcon}>
              <Ionicons name="briefcase-outline" size={23} color={C.primary} />
            </View>

            <View style={styles.statusInfo}>
              <Text style={styles.smallLabel}>MÃ YÊU CẦU</Text>

              <Text style={styles.orderCode} numberOfLines={2}>
                #{request.id_request || orderId}
              </Text>
            </View>
          </View>

          <View
            style={[styles.statusBadge, { backgroundColor: status.background }]}
          >
            <Ionicons name={status.icon} size={17} color={status.color} />

            <Text style={[styles.statusText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        <DetailCard>
          <SectionHeader icon="person-outline" title="Thông tin khách hàng" />

          <View style={styles.customerProfile}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={25} color={C.primary} />
            </View>

            <View style={styles.customerInfo}>
              <Text style={styles.customerName}>
                {safeText(customerName, "Khách hàng")}
              </Text>

              <Text style={styles.customerCaption}>Khách hàng đặt dịch vụ</Text>
            </View>
          </View>

          <Separator />

          <InfoRow label="Số điện thoại" value={phoneNumber} />

          {customer?.email ? (
            <>
              <Separator />
              <InfoRow label="Email" value={customer.email} />
            </>
          ) : null}

          {phoneNumber ? (
            <TouchableOpacity
              style={styles.callButton}
              onPress={handleCall}
              activeOpacity={0.85}
            >
              <Ionicons name="call-outline" size={18} color="#FFFFFF" />

              <Text style={styles.callButtonText}>Gọi cho khách hàng</Text>
            </TouchableOpacity>
          ) : null}
        </DetailCard>

        <DetailCard>
          <SectionHeader icon="construct-outline" title="Thông tin dịch vụ" />

          <View style={styles.serviceHighlight}>
            <Text style={styles.serviceLabel}>DỊCH VỤ ĐÃ ĐẶT</Text>

            <Text style={styles.serviceName}>
              {safeText(serviceName, "Chưa xác định dịch vụ")}
            </Text>
          </View>

          <InfoRow label="Mã đơn hàng" value={request.id_request || orderId} />

          <Separator />

          <InfoRow label="Ngày hẹn" value={formatDate(scheduledDate)} />

          <Separator />

          <InfoRow label="Giờ hẹn" value={formatTime(scheduledTime)} />
        </DetailCard>

        <DetailCard>
          <SectionHeader icon="location-outline" title="Địa điểm sửa chữa" />

          <View style={styles.addressBox}>
            <View style={styles.addressIcon}>
              <Ionicons name="location" size={20} color={C.primary} />
            </View>

            <Text style={styles.addressText}>{safeText(address)}</Text>
          </View>

          {address ? (
            <TouchableOpacity
              style={styles.mapButton}
              onPress={handleOpenMap}
              activeOpacity={0.8}
            >
              <Ionicons name="navigate-outline" size={18} color={C.primary} />

              <Text style={styles.mapButtonText}>Mở Google Maps</Text>

              <Ionicons name="arrow-up-right" size={17} color={C.primary} />
            </TouchableOpacity>
          ) : null}
        </DetailCard>

        <DetailCard>
          <SectionHeader icon="document-text-outline" title="Mô tả yêu cầu" />

          <View style={styles.descriptionBox}>
            <Text style={styles.description}>
              {safeText(description, "Khách hàng không cung cấp mô tả.")}
            </Text>
          </View>
        </DetailCard>

        {images.length > 0 && (
          <DetailCard>
            <SectionHeader
              icon="images-outline"
              title="Hình ảnh đính kèm"
              right={
                <View style={styles.countBadge}>
                  <Text style={styles.countText}>{images.length} ảnh</Text>
                </View>
              }
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {images.map((item, index) => {
                const imageUri = getImageUri(item);

                if (!imageUri) return null;

                return (
                  <TouchableOpacity
                    key={index}
                    activeOpacity={0.85}
                    onPress={() => {
                      // Có thể điều hướng sang màn hình xem ảnh lớn.
                    }}
                  >
                    <Image
                      source={{ uri: imageUri }}
                      style={styles.image}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </DetailCard>
        )}

        {technicianName || technicianPhone ? (
          <DetailCard>
            <SectionHeader
              icon="person-circle-outline"
              title="Kỹ thuật viên phụ trách"
            />

            <View style={styles.customerProfile}>
              <View style={styles.technicianAvatar}>
                <Ionicons name="construct" size={24} color="#2563EB" />
              </View>

              <View style={styles.customerInfo}>
                <Text style={styles.customerName}>
                  {safeText(technicianName)}
                </Text>

                <Text style={styles.customerCaption}>Kỹ thuật viên</Text>
              </View>
            </View>

            {technicianPhone ? (
              <>
                <Separator />
                <InfoRow label="Số điện thoại" value={technicianPhone} />
              </>
            ) : null}
          </DetailCard>
        ) : null}

        {hasInvoice && (
          <DetailCard>
            <SectionHeader icon="receipt-outline" title="Thông tin hóa đơn" />

            <View style={styles.invoiceHighlight}>
              <View style={styles.invoiceIcon}>
                <Ionicons name="receipt" size={23} color={C.green} />
              </View>

              <View style={styles.invoiceInfo}>
                <Text style={styles.invoiceLabel}>MÃ HÓA ĐƠN</Text>

                <Text style={styles.invoiceId}>
                  {safeText(invoice.id_invoices)}
                </Text>
              </View>
            </View>

            {invoice.total_amount !== undefined ? (
              <>
                <InfoRow
                  label="Tổng tiền"
                  value={`${Number(invoice.total_amount).toLocaleString("vi-VN")} đ`}
                  valueColor={C.primary}
                />
                <Separator />
              </>
            ) : null}

            {invoice.status_code ? (
              <InfoRow label="Trạng thái" value={invoice.status_code} />
            ) : null}
          </DetailCard>
        )}

        <DetailCard>
          <SectionHeader icon="time-outline" title="Lịch sử đơn hàng" />

          <View style={styles.historyRow}>
            <View style={styles.historyIcon}>
              <Ionicons name="add-circle-outline" size={18} color={C.green} />
            </View>

            <View style={styles.historyInfo}>
              <Text style={styles.historyTitle}>Ngày tạo đơn</Text>

              <Text style={styles.historyValue}>
                {formatDateTime(request.createdAt)}
              </Text>
            </View>
          </View>

          <View style={styles.historyLine} />

          <View style={styles.historyRow}>
            <View style={styles.historyIcon}>
              <Ionicons
                name="refresh-circle-outline"
                size={18}
                color={C.primary}
              />
            </View>

            <View style={styles.historyInfo}>
              <Text style={styles.historyTitle}>Cập nhật lần cuối</Text>

              <Text style={styles.historyValue}>
                {formatDateTime(request.updated_at)}
              </Text>
            </View>
          </View>
        </DetailCard>

        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={19} color={C.primary} />

          <Text style={styles.closeButtonText}>
            Quay lại danh sách đơn hàng
          </Text>
        </TouchableOpacity>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },

  centerScreen: {
    flex: 1,
    backgroundColor: C.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
  },

  loadingIcon: {
    width: 75,
    height: 75,
    borderRadius: 23,
    backgroundColor: C.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 22,
  },

  loadingTitle: {
    color: C.text,
    fontSize: 16,
    fontWeight: "800",
    marginTop: 16,
  },

  loadingDescription: {
    color: C.muted,
    fontSize: 12,
    marginTop: 7,
  },

  errorIcon: {
    width: 85,
    height: 85,
    borderRadius: 26,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  errorTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: C.text,
  },

  errorDescription: {
    fontSize: 13,
    color: C.secondary,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
  },

  retryButton: {
    height: 48,
    paddingHorizontal: 27,
    backgroundColor: C.primary,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 22,
  },

  retryText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 13,
  },

  backButton: {
    padding: 13,
    marginTop: 5,
  },

  backText: {
    color: C.secondary,
    fontSize: 13,
    fontWeight: "600",
  },

  // HEADER

  header: {
    minHeight: 76,
    backgroundColor: C.white,
    paddingHorizontal: 17,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F3F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  headerInfo: {
    flex: 1,
    marginLeft: 12,
  },

  headerTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: C.text,
  },

  headerSubtitle: {
    fontSize: 11,
    color: C.muted,
    marginTop: 4,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    padding: 15,
    paddingBottom: 25,
  },

  // STATUS

  statusCard: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.border,
  },

  statusTop: {
    flexDirection: "row",
    alignItems: "center",
  },

  statusIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: C.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  statusInfo: {
    flex: 1,
    marginLeft: 12,
  },

  smallLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  orderCode: {
    color: C.text,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 5,
  },

  statusBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 15,
    gap: 7,
  },

  statusText: {
    fontSize: 12,
    fontWeight: "800",
  },

  // CARD

  card: {
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: "#172033",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.035,
    shadowRadius: 7,
    elevation: 2,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
  },

  sectionIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    backgroundColor: C.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  sectionTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "800",
    color: C.text,
  },

  // CUSTOMER

  customerProfile: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  avatar: {
    width: 49,
    height: 49,
    borderRadius: 16,
    backgroundColor: C.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  technicianAvatar: {
    width: 49,
    height: 49,
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },

  customerInfo: {
    flex: 1,
    marginLeft: 12,
  },

  customerName: {
    fontSize: 14,
    fontWeight: "800",
    color: C.text,
  },

  customerCaption: {
    color: C.muted,
    fontSize: 11,
    marginTop: 5,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },

  infoLabel: {
    color: C.secondary,
    fontSize: 12,
    flex: 1,
  },

  infoValue: {
    color: C.text,
    fontSize: 12,
    fontWeight: "700",
    flex: 1.5,
    textAlign: "right",
  },

  separator: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 13,
  },

  callButton: {
    height: 46,
    backgroundColor: C.primary,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 17,
  },

  callButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
  },

  // SERVICE

  serviceHighlight: {
    backgroundColor: C.primaryLight,
    borderRadius: 13,
    padding: 13,
    marginBottom: 16,
  },

  serviceLabel: {
    color: "#C2410C",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
  },

  serviceName: {
    fontSize: 15,
    fontWeight: "800",
    color: C.text,
    marginTop: 6,
  },

  // ADDRESS

  addressBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 13,
    padding: 13,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },

  addressIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: C.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  addressText: {
    flex: 1,
    color: C.text,
    fontSize: 12,
    lineHeight: 21,
    fontWeight: "600",
  },

  mapButton: {
    height: 44,
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 12,
    backgroundColor: C.primaryLight,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
    marginTop: 12,
  },

  mapButtonText: {
    fontSize: 12,
    color: C.primaryDark,
    fontWeight: "800",
  },

  // DESCRIPTION

  descriptionBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 13,
  },

  description: {
    color: "#475569",
    fontSize: 13,
    lineHeight: 22,
  },

  // IMAGES

  countBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    backgroundColor: C.primaryLight,
    borderRadius: 8,
  },

  countText: {
    fontSize: 10,
    fontWeight: "800",
    color: C.primaryDark,
  },

  image: {
    width: 125,
    height: 125,
    borderRadius: 13,
    marginRight: 10,
    backgroundColor: "#F1F5F9",
  },

  // INVOICE

  invoiceHighlight: {
    backgroundColor: "#F0FDF4",
    borderRadius: 13,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },

  invoiceIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
  },

  invoiceInfo: {
    flex: 1,
    marginLeft: 11,
  },

  invoiceLabel: {
    color: "#16A34A",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },

  invoiceId: {
    fontSize: 13,
    color: C.text,
    fontWeight: "800",
    marginTop: 5,
  },

  // HISTORY

  historyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  historyIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },

  historyInfo: {
    flex: 1,
  },

  historyTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: C.text,
  },

  historyValue: {
    fontSize: 11,
    color: C.secondary,
    marginTop: 4,
  },

  historyLine: {
    width: 1,
    height: 17,
    backgroundColor: C.border,
    marginLeft: 16,
    marginVertical: 3,
  },

  emptyValue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  emptyValueText: {
    fontSize: 12,
    color: C.muted,
  },

  // FOOTER

  closeButton: {
    minHeight: 49,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: "#FED7AA",
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 3,
  },

  closeButtonText: {
    fontSize: 13,
    color: C.primaryDark,
    fontWeight: "800",
  },
});
