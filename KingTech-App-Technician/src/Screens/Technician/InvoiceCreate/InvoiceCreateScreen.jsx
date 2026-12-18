import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { apiGet, apiPost } from "../../../utils/api";

import PaymentPicker from "../../../Components/Technician/InvoiceCreate/PaymentPicker/PaymentPicker";
import ItemList from "../../../Components/Technician/InvoiceCreate/ItemList/ItemList";
import LaborInput from "../../../Components/Technician/InvoiceCreate/LaborInput/LaborInput";
import TotalBox from "../../../Components/Technician/InvoiceCreate/TotalBox/TotalBox";

const COLORS = {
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

const getPayload = (response) =>
  response?.data?.data ?? response?.data ?? response;

const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("vi-VN")} đ`;

export default function InvoiceCreateScreen({ route, navigation }) {
  const orderId = route.params?.orderId;

  const [customerId, setCustomerId] = useState(
    route.params?.customerId ?? route.params?.customer_id ?? null,
  );

  const [customerLoading, setCustomerLoading] = useState(false);

  const [items, setItems] = useState([{ name: "", quantity: "1", price: "0" }]);

  const [laborCost, setLaborCost] = useState("");

  const [paymentMethodId, setPaymentMethodId] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [paymentLoading, setPaymentLoading] = useState(true);
  const [paymentError, setPaymentError] = useState("");

  const [loading, setLoading] = useState(false);

  const [notification, setNotification] = useState({
    visible: false,
    type: "success",
    title: "",
    message: "",
    goBack: false,
  });

  useEffect(() => {
    let active = true;

    const fetchPaymentMethods = async () => {
      try {
        setPaymentLoading(true);
        setPaymentError("");

        const response = await apiGet("/paymentmethod/");
        const payload = getPayload(response);

        if (!Array.isArray(payload)) {
          throw new Error("Không thể tải danh sách thanh toán.");
        }

        const methods = payload
          .filter((item) => item?.id_method != null && item?.name_method)
          .map((item) => ({
            id: String(item.id_method),
            name: String(item.name_method),
            code: item.code ?? "",
            iconBase64: item.iconBase64 ?? null,
          }));

        if (!active) return;

        setPaymentMethods(methods);

        setPaymentMethodId((previous) =>
          methods.some((method) => method.id === previous) ? previous : null,
        );
      } catch (error) {

        if (!active) return;

        setPaymentMethods([]);
        setPaymentMethodId(null);
        setPaymentError(
          error?.response?.data?.message ||
            error?.message ||
            "Không thể tải phương thức thanh toán.",
        );
      } finally {
        if (active) setPaymentLoading(false);
      }
    };

    fetchPaymentMethods();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!orderId || customerId) return;

    let active = true;

    const fetchCustomer = async () => {
      try {
        setCustomerLoading(true);

        const response = await apiGet(
          `/request/id=${encodeURIComponent(String(orderId))}`,
        );

        const data = getPayload(response);
        const request = Array.isArray(data) ? data[0] : data;

        const id =
          request?.id_customer ??
          request?.customer_id ??
          request?.customer?.id_user ??
          request?.customer?.id_customer ??
          request?.customer?.id;

        if (active && id != null && String(id).trim()) {
          setCustomerId(String(id));
        }
      } catch (error) {
        console.log("LOAD REQUEST CUSTOMER ERROR:", error);
      } finally {
        if (active) setCustomerLoading(false);
      }
    };

    fetchCustomer();

    return () => {
      active = false;
    };
  }, [orderId, customerId]);

  const totalMaterial = useMemo(() => {
    return items.reduce((sum, item) => {
      const quantity = Number(item.quantity || 0);
      const price = Number(item.price || 0);

      return sum + quantity * price;
    }, 0);
  }, [items]);

  const laborAmount = Number(laborCost || 0);

  const total = totalMaterial + laborAmount;

  const showNotification = useCallback(
    (type, title, message, goBack = false) => {
      setNotification({
        visible: true,
        type,
        title,
        message,
        goBack,
      });
    },
    [],
  );

  const closeNotification = () => {
    const shouldGoBack = notification.goBack;

    setNotification((previous) => ({
      ...previous,
      visible: false,
    }));

    if (shouldGoBack) {
      navigation.goBack();
    }
  };
  const handleSubmit = async () => {
    if (loading) return;

    try {
      if (!orderId) {
        throw new Error("Không tìm thấy mã yêu cầu.");
      }

      if (!customerId) {
        throw new Error("Không tìm thấy ID khách hàng.");
      }

      if (paymentLoading || paymentError || paymentMethods.length === 0) {
        throw new Error("Danh sách phương thức thanh toán chưa sẵn sàng.");
      }

      if (
        !paymentMethodId ||
        !paymentMethods.some((method) => method.id === paymentMethodId)
      ) {
        throw new Error("Vui lòng chọn phương thức thanh toán.");
      }

      if (
        items.some((item) => {
          const quantity = Number(item.quantity);
          const price = Number(item.price);

          return (
            !item.name?.trim() ||
            !Number.isFinite(quantity) ||
            quantity <= 0 ||
            !Number.isFinite(price) ||
            price < 0
          );
        })
      ) {
        throw new Error("Vui lòng nhập đầy đủ thông tin vật tư hợp lệ.");
      }

      if (
        laborCost === "" ||
        !Number.isFinite(laborAmount) ||
        laborAmount < 0
      ) {
        throw new Error("Chi phí nhân công không hợp lệ.");
      }

      if (!Number.isFinite(total) || total <= 0) {
        throw new Error("Tổng tiền hóa đơn phải lớn hơn 0.");
      }

      setLoading(true);

      const details = items.map((item) => {
        const quantity = Number(item.quantity);
        const price = Number(item.price);

        return {
          name: item.name.trim(),
          quantity,
          price,
          total_price: quantity * price,
        };
      });

      // Gộp tiền công vào danh sách chi tiết hóa đơn.
      if (laborAmount > 0) {
        details.push({
          name: "Công thợ",
          quantity: 1,
          price: laborAmount,
          total_price: laborAmount,
        });
      }

      const payload = {
        payment_method_id: String(paymentMethodId),
        customer_id: String(customerId),
        request_id: String(orderId),
        detailInvoiceDTOS: details,
      };

      const response = await apiPost("/technician/invoices/", payload);

      const result = response?.data ?? response;
      const status = result?.httpStatus;

      if (
        result?.success === false ||
        (typeof status === "string" &&
          !["OK", "CREATED"].includes(status.toUpperCase())) ||
        (typeof status === "number" && status >= 400)
      ) {
        throw new Error(result?.message || "Không thể tạo hóa đơn.");
      }

      showNotification(
        "success",
        "Tạo hóa đơn thành công!",
        "Hóa đơn đã được lưu vào hệ thống.",
        true,
      );
    } catch (error) {

      showNotification(
        "error",
        "Không thể tạo hóa đơn",
        error?.response?.data?.message ||
          error?.message ||
          "Đã xảy ra lỗi. Vui lòng thử lại.",
      );
    } finally {
      setLoading(false);
    }
  };

  const isSuccess = notification.type === "success";

  const submitDisabled =
    loading ||
    paymentLoading ||
    !!paymentError ||
    paymentMethods.length === 0 ||
    customerLoading ||
    !customerId;

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <StatusBar backgroundColor={COLORS.background} barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={loading}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Tạo hóa đơn</Text>
          <Text style={styles.headerSubtitle}>Chi tiết thanh toán dịch vụ</Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="receipt-outline" size={22} color={COLORS.primary} />
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.orderCard}>
            <View style={styles.orderIcon}>
              <Ionicons
                name="document-text-outline"
                size={23}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.orderInfo}>
              <Text style={styles.orderLabel}>MÃ YÊU CẦU</Text>
              <Text style={styles.orderId} numberOfLines={2}>
                #{orderId || "Chưa xác định"}
              </Text>
              <Text style={styles.orderHint}>
                Hóa đơn dành cho yêu cầu sửa chữa này
              </Text>
            </View>

            <View style={styles.orderCheck}>
              <Ionicons
                name="checkmark-circle"
                size={22}
                color={COLORS.green}
              />
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="wallet-outline"
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Thanh toán</Text>
                <Text style={styles.sectionSubtitle}>
                  Chọn phương thức thanh toán cho khách hàng
                </Text>
              </View>
            </View>

            {paymentLoading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator color={COLORS.primary} />
                <Text style={styles.loadingText}>
                  Đang tải phương thức thanh toán...
                </Text>
              </View>
            ) : paymentError ? (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={21}
                  color={COLORS.red}
                />
                <Text style={styles.errorText}>{paymentError}</Text>
              </View>
            ) : paymentMethods.length === 0 ? (
              <View style={styles.errorBox}>
                <Ionicons
                  name="information-circle-outline"
                  size={21}
                  color={COLORS.red}
                />
                <Text style={styles.errorText}>
                  Chưa có phương thức thanh toán nào.
                </Text>
              </View>
            ) : (
              <PaymentPicker
                value={paymentMethodId}
                onChange={(id) => setPaymentMethodId(String(id))}
                options={paymentMethods}
              />
            )}
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="construct-outline"
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Vật tư sửa chữa</Text>
                <Text style={styles.sectionSubtitle}>
                  Nhập vật liệu và chi phí sử dụng
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countText}>{items.length}</Text>
              </View>
            </View>

            <ItemList items={items} setItems={setItems} />
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="person-outline"
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.sectionHeading}>
                <Text style={styles.sectionTitle}>Chi phí nhân công</Text>
                <Text style={styles.sectionSubtitle}>
                  Nhập tiền công thực hiện sửa chữa
                </Text>
              </View>
            </View>

            <LaborInput value={laborCost} onChange={setLaborCost} />
          </View>

          <TotalBox
            total={total}
            totalMaterial={totalMaterial}
            laborCost={laborAmount}
          />

          <TouchableOpacity
            style={[
              styles.submitButton,
              submitDisabled && styles.submitDisabled,
            ]}
            onPress={handleSubmit}
            disabled={submitDisabled}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Ionicons name="receipt-outline" size={21} color="#FFFFFF" />
            )}

            <Text style={styles.submitText}>
              {loading ? "Đang tạo hóa đơn..." : "Xác nhận tạo hóa đơn"}
            </Text>

            {!loading && (
              <Ionicons name="arrow-forward" size={19} color="#FFFFFF" />
            )}
          </TouchableOpacity>

          <View style={styles.securityNote}>
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color={COLORS.muted}
            />
            <Text style={styles.securityText}>
              Thông tin hóa đơn được lưu vào hệ thống
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      
      <Modal
        visible={notification.visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeNotification}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <View
              style={[
                styles.modalIcon,
                {
                  backgroundColor: isSuccess ? "#E8F8EF" : "#FDECEC",
                },
              ]}
            >
              <Ionicons
                name={isSuccess ? "checkmark-circle" : "close-circle"}
                size={58}
                color={isSuccess ? COLORS.green : COLORS.red}
              />
            </View>

            <Text style={styles.modalTitle}>{notification.title}</Text>

            <Text style={styles.modalMessage}>{notification.message}</Text>

            <TouchableOpacity
              style={[
                styles.modalButton,
                {
                  backgroundColor: isSuccess ? COLORS.green : COLORS.primary,
                },
              ]}
              onPress={closeNotification}
              activeOpacity={0.85}
            >
              <Text style={styles.modalButtonText}>
                {isSuccess ? "Hoàn tất" : "Đã hiểu"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    minHeight: 76,
    backgroundColor: COLORS.white,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#F3F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  headerInfo: {
    flex: 1,
    marginLeft: 13,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 3,
  },

  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },

  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  orderIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  orderInfo: {
    flex: 1,
    marginLeft: 13,
  },

  orderLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.muted,
    letterSpacing: 1,
  },

  orderId: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.primaryDark,
    marginTop: 4,
  },

  orderHint: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  orderCheck: {
    marginLeft: 8,
  },

  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 17,
  },

  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionHeading: {
    flex: 1,
    marginLeft: 11,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 3,
  },

  countBadge: {
    minWidth: 28,
    height: 28,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  countText: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: "800",
  },

  loadingBox: {
    paddingVertical: 20,
    alignItems: "center",
  },

  loadingText: {
    fontSize: 12,
    color: COLORS.secondary,
    marginTop: 9,
  },

  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    padding: 13,
    borderRadius: 12,
    gap: 9,
  },

  errorText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.red,
  },

  submitButton: {
    minHeight: 55,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 5,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },

  submitDisabled: {
    opacity: 0.55,
  },

  submitText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },

  securityNote: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 17,
    gap: 7,
  },

  securityText: {
    color: COLORS.muted,
    fontSize: 11,
  },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    backgroundColor: "rgba(15,23,42,0.38)",
  },

  modalBox: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 25,
    alignItems: "center",
    elevation: 15,
  },

  modalIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
  },

  modalMessage: {
    fontSize: 13,
    color: COLORS.secondary,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 23,
  },

  modalButton: {
    height: 49,
    width: "100%",
    borderRadius: 13,
    justifyContent: "center",
    alignItems: "center",
  },

  modalButtonText: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.white,
  },
});
