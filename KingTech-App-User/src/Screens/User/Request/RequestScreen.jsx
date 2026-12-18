import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Image,
  TextInput,
  ActivityIndicator,
  Keyboard,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import TopTabs from "../../../Components/User/Request/TopTabs";
import StatusFilter from "../../../Components/User/Request/StatusFilter";
import RequestCard from "../../../Components/User/Request/RequestCard";
import BillCard from "../../../Components/User/Request/BillCard";
import VoucherModal from "../../../Components/User/Request/VoucherModal";
import { apiGet, apiPost, getUserId, getToken } from "../../../utils/api";
import * as WebBrowser from "expo-web-browser";
import { showToast } from "../../../utils/showToast";
const unwrap = (value) => value?.data ?? value;
const getWalletId = (wallet) =>
  wallet?.walletId ?? wallet?.idWallet ?? wallet?.id;
const getPaymentCode = (bill) => {
  const raw = bill?.code;
  return String(raw ?? "")
    .trim()
    .toUpperCase();
};
const apiError = (body, fallback) =>
  (typeof body === "object" &&
    body !== null &&
    (body.message || body.error || body.description)) ||
  fallback;
const mapStatus = (status) => {
  const value = String(status ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, "_");
  const statusMap = {
    WAITING_FOR_TECHNICIAN: "REQUEST_CREATED",
    SEARCHING: "REQUEST_CREATED",
    REQUEST_CREATED: "REQUEST_CREATED",
    RECEIVED: "TECHNICIAN_ACCEPTED",
    ACCEPTED: "TECHNICIAN_ACCEPTED",
    TECHNICIAN_ACCEPTED: "TECHNICIAN_ACCEPTED",
    RECEIVING: "IN_PROGRESS",
    IN_PROGRESS: "IN_PROGRESS",
    COMPLETED: "COMPLETED",
    CANCEL: "CANCELLED",
    CANCELED: "CANCELLED",
    CANCELLED: "CANCELLED",
  };
  // Không tự động gán trạng thái lạ về "Chờ thợ",
  // vì như vậy sẽ khiến bộ lọc hiển thị sai.
  return statusMap[value] || value || "UNKNOWN";
};
const getRequestStatus = (item) =>
  mapStatus(
    item?.status_code ??
      item?.statusCode ??
      item?.name_status ??
      item?.status ??
      "",
  );
WebBrowser.maybeCompleteAuthSession();
export default function RequestScreen({ navigation, route }) {
  const [activeTab, setActiveTab] = useState("requests");
  const [loading, setLoading] = useState(false);
  const [requestStatus, setRequestStatus] = useState("REQUEST_CREATED");
  const [billStatus, setBillStatus] = useState("all");
  const [requests, setRequests] = useState([]);
  const [bills, setBills] = useState([]);
  //phân trang
  const [billPage, setBillPage] = useState(1);
  const [billTotalPage, setBillTotalPage] = useState(1);
  const [loadingBill, setLoadingBill] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankList, setBankList] = useState([]);
  const [loadingBank, setLoadingBank] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [checkingPayment, setCheckingPayment] = useState(null);
  const [showPinModal, setShowPinModal] = useState(false);
  const [paymentPin, setPaymentPin] = useState("");
  const [payingWallet, setPayingWallet] = useState(false);
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const reopenVoucherModal = useRef(false);

  useFocusEffect(
    useCallback(() => {
      if (reopenVoucherModal.current) {
        reopenVoucherModal.current = false;
        setShowVoucherModal(true);
      }
    }, []),
  );

  const handleViewVoucher = (voucher) => {
    if (!voucher?.idVoucher || verifyingVoucher) return;
    reopenVoucherModal.current = true;
    setShowVoucherModal(false);
    navigation.navigate("VoucherDetail", {
      idVoucher: voucher.idVoucher,
    });
  };

  const [vouchers, setVouchers] = useState([]);
  const [loadingVouchers, setLoadingVouchers] = useState(false);
  const [voucherError, setVoucherError] = useState("");
  const [selectedVoucher, setSelectedVoucher] = useState(null);
  const [verifyingVoucher, setVerifyingVoucher] = useState(false);
  const [verifyingVoucherId, setVerifyingVoucherId] = useState(null);
  const verifyLock = useRef(false);
  const [selectionError, setSelectionError] = useState("");
  const [payingBank, setPayingBank] = useState(false);
  const gross = Math.max(0, Number(selectedBill?.total_amount) || 0);
  const discount = selectedVoucher
    ? Math.min(
        gross,
        Math.floor((gross * Number(selectedVoucher.discountValue)) / 100),
        selectedVoucher.maxDiscount == null
          ? gross
          : Number(selectedVoucher.maxDiscount),
      )
    : 0;
  const payable = Math.max(0, gross - discount);
  const money = (value) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(value);
  const requestStatuses = [
    {
      key: "REQUEST_CREATED",
      label: "Chờ thợ",
      icon: "time-outline",
    },
    {
      key: "TECHNICIAN_ACCEPTED",
      label: "Đã nhận",
      icon: "checkmark-circle-outline",
    },
    { key: "IN_PROGRESS", label: "Đang sửa", icon: "build-outline" },
    { key: "COMPLETED", label: "Hoàn thành", icon: "checkmark-done-outline" },
    { key: "CANCELLED", label: "Đã hủy", icon: "close-circle-outline" },
  ];
  const billStatuses = [
    { key: "all", label: "Tất cả", icon: "apps-outline" },
    { key: "UNPAID", label: "Chưa thanh toán", icon: "time-outline" },
    { key: "PAID", label: "Đã thanh toán", icon: "cash-outline" },
  ];
  // Chỉ nhận kết quả của lần tải mới nhất, tránh dữ liệu cũ ghi đè.
  const requestLoadId = useRef(0);
  const billLoadId = useRef(0);

  const fetchRequests = useCallback(async () => {
    const loadId = ++requestLoadId.current;
    setLoading(true);
    try {
      const userId = await getUserId();
      if (!userId || !(await getToken())) {
        if (loadId === requestLoadId.current) setRequests([]);
        return;
      }
      const json = await apiGet(
        `/customer/request/id_customer=${encodeURIComponent(userId)}`,
      );
      if (loadId !== requestLoadId.current) return;
      if (json.message === "Success") {
        setRequests(Array.isArray(json.data) ? json.data : []);
      } else {
        showToast("error", "Không lấy được dữ liệu");
      }
    } catch (err) {
      if (loadId !== requestLoadId.current) return;
      showToast("error", "Lỗi server");
    } finally {
      if (loadId === requestLoadId.current) setLoading(false);
    }
  }, []);

  const handleRatingDeleted = (ratingId) => {
    setRequests((previous) =>
      previous.map((item) =>
        item.rating?.id_rating === ratingId
          ? { ...item, rating: null, ratingTechnician: false }
          : item,
      ),
    );
    fetchRequests();
  };

  const fetchBills = useCallback(async (page = 1) => {
    const loadId = ++billLoadId.current;
    setLoadingBill(true);
    try {
      const userId = await getUserId();
      if (!userId || !(await getToken())) {
        if (loadId === billLoadId.current) setBills([]);
        return;
      }
      const json = await apiGet(
        `/customer/invoices/id=${encodeURIComponent(userId)}?pageNo=${page}`,
      );
      if (loadId !== billLoadId.current) return;
      if (json.message === "Success") {
        setBills(Array.isArray(json.data) ? json.data : []);
        setBillTotalPage(Math.max(1, Number(json.total_page) || 1));
      } else {
        showToast("error", "Không lấy được hóa đơn");
      }
    } catch (err) {
      if (loadId !== billLoadId.current) return;;
      showToast("error", "Lỗi server");
    } finally {
      if (loadId === billLoadId.current) setLoadingBill(false);
    }
  }, []);

  // Tải lại khi focus, đổi tab, đổi trạng thái hoặc đổi trang.
  const selectedStatus = activeTab === "requests" ? requestStatus : billStatus;
  useFocusEffect(
    useCallback(() => {
      if (activeTab === "requests") {
        fetchRequests();
      } else if (activeTab === "bills") {
        fetchBills(billPage);
      }
      return () => {
        ++requestLoadId.current;
        ++billLoadId.current;
      };
    }, [
      activeTab,
      selectedStatus,
      billPage,
      fetchRequests,
      fetchBills,
      route?.params?.refreshKey,
    ]),
  );

  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    if (tab === "bills") setBillPage(1);
    setActiveTab(tab);
  };
  //tính số lượng
  const getStatusCounts = (list, field) => {
    const counts = {};
    list.forEach((item) => {
      const key = item[field];
      counts[key] = (counts[key] || 0) + 1;
    });
    return counts;
  };
  // Đếm yêu cầu theo cùng một chuẩn trạng thái với bộ lọc.
  // Backend có thể trả WAITING_FOR_TECHNICIAN / SEARCHING / CANCEL...
  // nhưng UI lọc theo REQUEST_CREATED / CANCELLED.
  const requestCounts = requests.reduce((counts, item) => {
    const key = getRequestStatus(item);
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
  const billCounts = getStatusCounts(bills, "name_status");
  const data = activeTab === "requests" ? requests : bills;
  const statuses =
    activeTab === "requests"
      ? requestStatuses.map((s) => ({
          ...s,
          count: requestCounts[s.key] || 0,
        }))
      : billStatuses.map((s) => ({
          ...s,
          count: s.key === "all" ? bills.length : billCounts[s.key] || 0,
        }));
  const currentStatus = activeTab === "requests" ? requestStatus : billStatus;
  const filtered = data.filter((item) => {
    if (currentStatus === "all") return true;
    if (activeTab === "requests") {
      return getRequestStatus(item) === currentStatus;
    }
    return (
      String(item?.name_status ?? "")
        .trim()
        .toUpperCase() === currentStatus
    );
  });
  const handleStatusChange = (key) => {
    if (activeTab === "requests") {
      if (key === requestStatus) fetchRequests();
      else setRequestStatus(key);
    } else {
      if (key === billStatus && billPage === 1) fetchBills(1);
      else {
        setBillPage(1);
        setBillStatus(key);
      }
    }
  };
  const fetchVouchers = async () => {
    setLoadingVouchers(true);
    setVoucherError("");
    try {
      const id = await getUserId();
      if (!id || !(await getToken())) throw new Error("Vui lòng đăng nhập lại");
      const result = unwrap(
        await apiGet(`/customer/voucher/idCustomer=${encodeURIComponent(id)}`),
      );
      if (!Array.isArray(result))
        throw new Error("Dữ liệu voucher không hợp lệ");
      setVouchers(result);
    } catch (error) {
      setVouchers([]);
      setVoucherError(error.message || "Không tải được voucher");
    } finally {
      setLoadingVouchers(false);
    }
  };
  const startBillPayment = (bill) => {
    if (payingWallet || payingBank || checkingPayment) return;
    const code = getPaymentCode(bill);
    if (!["KINGTECH_PAY", "KNGTECH_PAY", "VNPAY"].includes(code)) {
      showToast("error", "Phương thức thanh toán chưa được hỗ trợ");
      return;
    }
    setSelectedBill(bill);
    setSelectionError("");
    setSelectedVoucher(null);
    setVouchers([]);
    setShowVoucherModal(true);
    fetchVouchers();
  };
  const voucherReason = (v) => {
    if (v.status !== "AVAILABLE") return "Voucher không khả dụng";
    if (Number(v.usageCount) >= Number(v.usageLimit))
      return "Đã hết lượt sử dụng";
    if (v.maxUsage != null && Number(v.usedCount) >= Number(v.maxUsage))
      return "Voucher đã hết lượt";
    if (gross < Number(v.minOrderValue || 0))
      return "Chưa đạt giá trị đơn tối thiểu";
    if (!(Number(v.discountValue) > 0) || Number(v.maxDiscount ?? gross) < 0)
      return "Mức giảm không hợp lệ";
    return "";
  };

  const handleSelectVoucher = async (voucher) => {
    if (verifyLock.current || !selectedBill) return;

    setSelectionError("");

    // Không sử dụng voucher
    if (!voucher) {
      setSelectedVoucher(null);
      return;
    }

    const reason = voucherReason(voucher);

    if (reason) {
      setSelectionError(reason);
      showToast("error", reason);
      return;
    }

    const idCustomerVoucher = voucher.idCustomerVoucher;

    // Lấy ID yêu cầu sửa chữa từ hóa đơn
    const idBill = selectedBill.id_invoices;

    if (!idCustomerVoucher) {
      showToast("error", "Không tìm thấy ID voucher");
      return;
    }

    if (!idBill) {
      showToast("error", "Không tìm thấy ID yêu cầu sửa chữa");
      return;
    }

    verifyLock.current = true;
    setVerifyingVoucher(true);
    setVerifyingVoucherId(idCustomerVoucher);

    // Chuyển thông báo Backend sang tiếng Việt
    const getVoucherMessage = (message) => {
      const messages = {
        "Voucher already exists": "Voucher không còn khả dụng",
        "Voucher limit exceeded": "Voucher đã hết lượt sử dụng",
        "Voucher expired": "Voucher đã hết hạn",
        Success: "Áp dụng voucher thành công",
      };

      return messages[message] || message || "Voucher không hợp lệ";
    };

    try {
      const response = await apiPost(
        `/customer/verify/voucher/id=${encodeURIComponent(idCustomerVoucher)}?idBill=${encodeURIComponent(idBill)}`,
      );

      const result = response?.httpStatus != null ? response : unwrap(response);

      const status = String(result?.httpStatus ?? "").toUpperCase();

      if (!["OK", "200"].includes(status)) {
        throw new Error(getVoucherMessage(result?.message));
      }

      // Chỉ chọn voucher khi xác minh thành công
      setSelectedVoucher(voucher);
      setSelectionError("");

      showToast("success", "Áp dụng voucher thành công");
    } catch (error) {
      const data = error?.response?.data;

      const message = getVoucherMessage(
        data?.message || data?.error || error?.message,
      );

      setSelectionError(message);
      showToast("error", message);
    } finally {
      verifyLock.current = false;
      setVerifyingVoucher(false);
      setVerifyingVoucherId(null);
    }
  };

  const continuePayment = () => {
    if (
      !selectedBill ||
      verifyLock.current ||
      verifyingVoucher ||
      loadingVouchers
    )
      return;
    setShowVoucherModal(false);
    if (getPaymentCode(selectedBill) === "VNPAY") setShowBankModal(true);
    else {
      setPaymentPin("");
      setShowPinModal(true);
    }
  };

  const payWithKingTech = async () => {
    if (payingWallet || !selectedBill) return;
    if (!/^\d{6}$/.test(paymentPin)) {
      showToast("error", "Vui lòng nhập đúng mã PIN 6 số");
      return;
    }
    setPayingWallet(true);
    Keyboard.dismiss();
    try {
      if (!(await getToken())) throw new Error("Vui lòng đăng nhập lại");
      const walletBody = await apiGet("/wallet/my-wallets");
      const walletId = getWalletId(unwrap(walletBody));
      if (!walletId) throw new Error("API ví chưa trả về walletId/idWallet/id");
      const params = new URLSearchParams({
        paymentCode: paymentPin,
        walletId: String(walletId),
      });
      const pinBody = await apiPost(
        `/wallet/payment/code?${params.toString()}`,
      );
      const valid =
        pinBody === true ||
        pinBody === "true" ||
        unwrap(pinBody) === true ||
        unwrap(pinBody) === "true";
      if (!valid) {
        showToast("error", "Mã PIN không chính xác");
        setPaymentPin("");
        return;
      }
      const invoiceId = selectedBill.id_invoices ?? selectedBill.id_invoice;
      if (!invoiceId) throw new Error("Không tìm thấy ID hóa đơn");
      const payBody = await apiPost(
        `/customer/payment/pay/${encodeURIComponent(String(invoiceId))}`,
        {
          idInvoice: String(invoiceId),
          idVoucher: selectedVoucher?.idCustomerVoucher ?? null,
        },
      );
      // Chỉ xác nhận thành công khi backend báo trạng thái hợp lệ.
      if (
        payBody?.httpStatus &&
        String(payBody.httpStatus).toUpperCase() !== "OK" &&
        String(payBody.httpStatus) !== "200"
      ) {
        throw new Error(apiError(payBody, "Thanh toán chưa thành công"));
      }
      setShowPinModal(false);
      setPaymentPin("");
      setSelectedBill(null);
      showToast("success", "Thanh toán KingTech Pay thành công");
      await fetchBills(billPage);
    } catch (error) {
      showToast("error", error.message || "Thanh toán thất bại");
    } finally {
      setPayingWallet(false);
    }
  };
  //thanh toán
  const handlePayment = async (item, bankCode) => {
    if (!item || payingBank) return;
    setPayingBank(true);
    try {
      if (!(await getToken())) throw new Error("Vui lòng đăng nhập lại");
      const payload = {
        bank: bankCode,
        amount: payable,
        idVoucher: selectedVoucher?.idCustomerVoucher ?? null,
        id_request: String(item.id_invoices),
        requestType: "invoice",
        userAgent: "mobile",
      };
      const paymentResult = await apiPost("/customer/payment/", payload, {
        responseType: "text",
      });
      const paymentUrl =
        typeof paymentResult === "string"
          ? paymentResult
          : (paymentResult?.paymentUrl ??
            paymentResult?.url ??
            paymentResult?.data);
      if (
        typeof paymentUrl !== "string" ||
        !(
          paymentUrl.trim().startsWith("https://") ||
          paymentUrl.trim().startsWith("http://")
        )
      ) {
        throw new Error("Backend không trả về URL thanh toán hợp lệ");
      }
      // LƯU ID ĐỂ CHECK
      setCheckingPayment(item.id_invoices);
      // MỞ VNPAY
      await WebBrowser.openBrowserAsync(paymentUrl);
    } catch (err) {
      showToast("error", "Thanh toán thất bại");
    } finally {
      setPayingBank(false);
    }
  };
  useEffect(() => {
    if (!checkingPayment) return;
    const interval = setInterval(async () => {
      try {
        const checkJson = await apiGet(
          `/invoices/id-invoice=${encodeURIComponent(String(checkingPayment))}`,
        );
        if (checkJson?.data?.name_status === "PAID") {
          clearInterval(interval);
          setCheckingPayment(null);
          showToast("success", "Thanh toán thành công");
          fetchBills(billPage);
          navigation.navigate("CustomerMain", {
            screen: "Request",
          });
        }
      } catch (err) {
        console.log("Polling error:", err);
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [checkingPayment, billPage, fetchBills, navigation]);
  //LẤY DANH SÁCH NGÂN HÀNG
  useEffect(() => {
    if (!showBankModal) return;
    const fetchBanks = async () => {
      try {
        setLoadingBank(true);
        const res = await fetch("https://api.vietqr.io/v2/banks");
        const json = await res.json();
        if (json.code === "00") {
          const mockNCB = {
            id: 999,
            name: "Ngân hàng Quốc Dân",
            shortName: "NCB",
            code: "NCB",
            logo: "https://api.vietqr.io/img/NCB.png",
          };
          const mappedBanks = json.data.map((bank) => ({
            id: bank.id,
            name: bank.name,
            code: bank.code, // dùng cái này gửi lên backend
            shortName: bank.shortName,
            logo: bank.logo,
          }));
          setBankList([mockNCB, ...mappedBanks]);
        } else {
          showToast("error", "Không lấy được ngân hàng");
        }
      } catch (err) {
        showToast("error", "Lỗi tải ngân hàng");
      } finally {
        setLoadingBank(false);
      }
    };
    fetchBanks();
  }, [showBankModal]);

  const unpaidCount = bills.filter(
    (bill) => String(bill?.name_status || "").toUpperCase() === "UNPAID",
  ).length;

  const renderLoading = (message) => (
    <View style={styles.stateCard}>
      <ActivityIndicator size="large" color={COLORS.primary} />
      <Text style={styles.stateTitle}>{message}</Text>
      <Text style={styles.stateDescription}>Vui lòng chờ trong giây lát.</Text>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.stateCard}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name={
            activeTab === "requests" ? "construct-outline" : "receipt-outline"
          }
          size={30}
          color={COLORS.primary}
        />
      </View>
      <Text style={styles.stateTitle}>
        {activeTab === "requests"
          ? "Chưa có yêu cầu nào"
          : "Không tìm thấy hóa đơn"}
      </Text>
      <Text style={styles.stateDescription}>
        {activeTab === "requests"
          ? "Các yêu cầu sửa chữa của bạn sẽ hiển thị tại đây."
          : "Hóa đơn sẽ xuất hiện sau khi yêu cầu sửa chữa được hoàn tất."}
      </Text>
      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.retryButton}
        onPress={
          activeTab === "requests" ? fetchRequests : () => fetchBills(billPage)
        }
      >
        <Ionicons name="refresh-outline" size={16} color={COLORS.white} />
        <Text style={styles.retryButtonText}>Tải lại</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerIcon}>
            <Ionicons
              name="document-text-outline"
              size={23}
              color={COLORS.primaryDark}
            />
          </View>
          <View style={styles.headerCopy}>
            <Text style={styles.headerEyebrow}>KINGTECH SERVICE</Text>
            <Text style={styles.headerTitle}>Quản lý yêu cầu</Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.8}
            accessibilityLabel="Làm mới"
            style={styles.refreshButton}
            onPress={() =>
              activeTab === "requests" ? fetchRequests() : fetchBills(billPage)
            }
          >
            <Ionicons name="refresh" size={20} color={COLORS.primaryDark} />
          </TouchableOpacity>
        </View>
        <Text style={styles.headerSubtitle}>
          Theo dõi tiến độ sửa chữa và quản lý thanh toán của bạn
        </Text>
        <View style={styles.headerStats}>
          <View style={styles.headerStat}>
            <View style={styles.headerStatIcon}>
              <Ionicons
                name="construct-outline"
                size={16}
                color={COLORS.primaryDark}
              />
            </View>
            <View>
              <Text style={styles.headerStatValue}>{requests.length}</Text>
              <Text style={styles.headerStatLabel}>Yêu cầu</Text>
            </View>
          </View>
          <View style={styles.headerStatDivider} />
          <View style={styles.headerStat}>
            <View style={styles.headerStatIcon}>
              <Ionicons
                name="wallet-outline"
                size={16}
                color={COLORS.primaryDark}
              />
            </View>
            <View>
              <Text style={styles.headerStatValue}>{unpaidCount}</Text>
              <Text style={styles.headerStatLabel}>Chưa thanh toán</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <TopTabs activeTab={activeTab} setActiveTab={handleTabChange} />

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>
              {activeTab === "requests"
                ? "Danh sách yêu cầu"
                : "Danh sách hóa đơn"}
            </Text>
            <Text style={styles.sectionSubtitle}>
              {activeTab === "requests"
                ? `${filtered.length} yêu cầu theo bộ lọc hiện tại`
                : `${filtered.length} hóa đơn theo bộ lọc hiện tại`}
            </Text>
          </View>
          <View style={styles.totalPill}>
            <Ionicons
              name={
                activeTab === "requests" ? "list-outline" : "receipt-outline"
              }
              size={14}
              color={COLORS.primaryDark}
            />
            <Text style={styles.totalPillText}>{data.length}</Text>
          </View>
        </View>

        <StatusFilter
          statuses={statuses}
          currentStatus={currentStatus}
          onChange={handleStatusChange}
        />

        {(activeTab === "requests" && loading) ||
        (activeTab === "bills" && loadingBill) ? (
          renderLoading(
            activeTab === "requests"
              ? "Đang tải yêu cầu..."
              : "Đang tải hóa đơn...",
          )
        ) : (
          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {filtered.length === 0
              ? renderEmpty()
              : filtered.map((item) =>
                  activeTab === "requests" ? (
                    <RequestCard
                      key={item.id_request}
                      item={item}
                      onRatingDeleted={handleRatingDeleted}
                      onPress={() => handleTabChange("bills")}
                      onViewDetail={(request) =>
                        navigation.navigate("RequestDetail", { request })
                      }
                      onReview={(request) =>
                        navigation.navigate("ReviewScreen", { request })
                      }
                    />
                  ) : (
                    <BillCard
                      key={item.id_invoices}
                      item={item}
                      onPay={startBillPayment}
                      onViewInvoice={(bill) =>
                        navigation.navigate("InvoiceDetail", { bill })
                      }
                    />
                  ),
                )}
          </ScrollView>
        )}

        {activeTab === "bills" && (
          <View style={styles.pagination}>
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={billPage <= 1 || loadingBill}
              onPress={() => setBillPage((page) => Math.max(1, page - 1))}
              style={[
                styles.pageButton,
                (billPage <= 1 || loadingBill) && styles.pageButtonDisabled,
              ]}
            >
              <Ionicons name="chevron-back" size={17} color={COLORS.text} />
              <Text style={styles.pageButtonText}>Trước</Text>
            </TouchableOpacity>
            <View style={styles.pageIndicator}>
              <Text style={styles.pageNumber}>{billPage}</Text>
              <Text style={styles.pageSlash}>/</Text>
              <Text style={styles.pageTotal}>{billTotalPage}</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={billPage >= billTotalPage || loadingBill}
              onPress={() =>
                setBillPage((page) => Math.min(billTotalPage, page + 1))
              }
              style={[
                styles.pageButton,
                (billPage >= billTotalPage || loadingBill) &&
                  styles.pageButtonDisabled,
              ]}
            >
              <Text style={styles.pageButtonText}>Tiếp</Text>
              <Ionicons name="chevron-forward" size={17} color={COLORS.text} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <VoucherModal
        showVoucherModal={showVoucherModal}
        loadingVouchers={loadingVouchers}
        voucherError={voucherError}
        vouchers={vouchers}
        selectedVoucher={selectedVoucher}
        verifyingVoucher={verifyingVoucher}
        verifyingVoucherId={verifyingVoucherId}
        selectionError={selectionError}
        gross={gross}
        discount={discount}
        payable={payable}
        money={money}
        voucherReason={voucherReason}
        fetchVouchers={fetchVouchers}
        handleSelectVoucher={handleSelectVoucher}
        handleViewVoucher={handleViewVoucher}
        continuePayment={continuePayment}
        onClose={() => {
          if (!verifyLock.current) setShowVoucherModal(false);
        }}
      />

      <Modal
        visible={showPinModal}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          if (!payingWallet) setShowPinModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.pinCard}>
            <View style={styles.modalIcon}>
              <Ionicons
                name="shield-checkmark-outline"
                size={27}
                color={COLORS.primary}
              />
            </View>
            <Text style={styles.pinTitle}>Thanh toán KingTech Pay</Text>
            <Text style={styles.pinSubtitle}>
              Nhập mã PIN 6 số để xác thực giao dịch
            </Text>
            <View style={styles.paymentAmountBox}>
              <Text style={styles.paymentAmountLabel}>Số tiền thanh toán</Text>
              <Text style={styles.paymentAmount}>{money(payable)}</Text>
            </View>
            <TextInput
              style={styles.pinInput}
              value={paymentPin}
              onChangeText={(value) =>
                setPaymentPin(value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="Nhập mã PIN"
              placeholderTextColor={COLORS.muted}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
              editable={!payingWallet}
              autoFocus
            />
            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.primaryButton,
                (payingWallet || paymentPin.length !== 6) &&
                  styles.buttonDisabled,
              ]}
              disabled={payingWallet || paymentPin.length !== 6}
              onPress={payWithKingTech}
            >
              {payingWallet ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Ionicons
                    name="lock-closed-outline"
                    size={18}
                    color={COLORS.white}
                  />
                  <Text style={styles.primaryButtonText}>
                    Xác nhận thanh toán
                  </Text>
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              disabled={payingWallet}
              onPress={() => {
                setShowPinModal(false);
                setPaymentPin("");
              }}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelButtonText}>Hủy giao dịch</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showBankModal}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => !payingBank && setShowBankModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.bankSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.bankHeader}>
              <View style={styles.bankHeaderIcon}>
                <Ionicons
                  name="business-outline"
                  size={23}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.bankHeaderCopy}>
                <Text style={styles.bankTitle}>Chọn ngân hàng</Text>
                <Text style={styles.bankSubtitle}>
                  Thanh toán {money(payable)}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowBankModal(false)}
                disabled={payingBank}
              >
                <Ionicons name="close" size={21} color={COLORS.secondary} />
              </TouchableOpacity>
            </View>
            {loadingBank ? (
              <View style={styles.bankLoading}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={styles.stateDescription}>
                  Đang tải danh sách ngân hàng...
                </Text>
              </View>
            ) : (
              <ScrollView
                style={styles.bankList}
                contentContainerStyle={styles.bankListContent}
                showsVerticalScrollIndicator={false}
              >
                {bankList.map((bank) => (
                  <TouchableOpacity
                    key={bank.id}
                    activeOpacity={0.75}
                    disabled={payingBank}
                    style={styles.bankItem}
                    onPress={() => {
                      setShowBankModal(false);
                      handlePayment(selectedBill, bank.code);
                    }}
                  >
                    <View style={styles.bankLogoWrap}>
                      <Image
                        source={{ uri: bank.logo }}
                        style={styles.bankLogo}
                        resizeMode="contain"
                      />
                    </View>
                    <View style={styles.bankInfo}>
                      <Text style={styles.bankShortName}>{bank.shortName}</Text>
                      <Text style={styles.bankName} numberOfLines={1}>
                        {bank.name}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={COLORS.muted}
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setShowBankModal(false)}
              style={styles.bankCancel}
            >
              <Text style={styles.bankCancelText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  primaryBorder: "#FED7AA",
  text: "#0F172A",
  heading: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E2E8F0",
  surface: "#F5F7FB",
  white: "#FFFFFF",
  success: "#16A34A",
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.white },
  header: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCopy: { flex: 1, gap: 3 },
  headerEyebrow: {
    color: COLORS.primaryDark,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  headerTitle: { color: COLORS.heading, fontSize: 22, fontWeight: "800" },
  refreshButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },
  headerStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    padding: 12,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerStat: { flex: 1, flexDirection: "row", alignItems: "center", gap: 9 },
  headerStatIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  headerStatValue: { color: COLORS.heading, fontSize: 19, fontWeight: "800" },
  headerStatLabel: { color: COLORS.secondary, fontSize: 11, marginTop: 2 },
  headerStatDivider: {
    width: 1,
    height: 34,
    backgroundColor: COLORS.border,
    marginHorizontal: 12,
  },
  content: {
    flex: 1,
    minHeight: 0,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 11,
  },
  sectionTitle: { color: COLORS.heading, fontSize: 16, fontWeight: "900" },
  sectionSubtitle: { color: COLORS.secondary, fontSize: 11, marginTop: 4 },
  totalPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  totalPillText: { color: COLORS.primaryDark, fontSize: 12, fontWeight: "900" },
  list: { flex: 1 },
  listContent: { paddingTop: 2, paddingBottom: 12, flexGrow: 1 },
  stateCard: {
    flex: 1,
    minHeight: 160,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 4,
  },
  emptyIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  stateTitle: {
    color: COLORS.heading,
    fontSize: 14,
    fontWeight: "800",
    marginTop: 8,
  },
  stateDescription: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 5,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: 11,
    marginTop: 15,
  },
  retryButtonText: { color: COLORS.white, fontSize: 12, fontWeight: "800" },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  pageButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pageButtonDisabled: { opacity: 0.4 },
  pageButtonText: { color: COLORS.text, fontSize: 12, fontWeight: "700" },
  pageIndicator: { flexDirection: "row", alignItems: "center", gap: 6 },
  pageNumber: { color: COLORS.primaryDark, fontSize: 14, fontWeight: "900" },
  pageSlash: { color: COLORS.muted, fontSize: 12 },
  pageTotal: { color: COLORS.secondary, fontSize: 13, fontWeight: "700" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  pinCard: {
    width: "100%",
    backgroundColor: COLORS.white,
    borderRadius: 23,
    padding: 22,
    alignItems: "center",
  },
  modalIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },
  pinTitle: { color: COLORS.heading, fontSize: 18, fontWeight: "900" },
  pinSubtitle: {
    color: COLORS.secondary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    marginTop: 6,
  },
  paymentAmountBox: {
    width: "100%",
    padding: 13,
    borderRadius: 13,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    marginTop: 16,
  },
  paymentAmountLabel: { color: COLORS.secondary, fontSize: 11 },
  paymentAmount: {
    color: COLORS.primaryDark,
    fontSize: 21,
    fontWeight: "900",
    marginTop: 4,
  },
  pinInput: {
    width: "100%",
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginTop: 15,
    marginBottom: 13,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 7,
    color: COLORS.heading,
  },
  primaryButton: {
    minHeight: 50,
    width: "100%",
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  primaryButtonText: { color: COLORS.white, fontSize: 14, fontWeight: "800" },
  buttonDisabled: { opacity: 0.5 },
  cancelButton: { paddingVertical: 13, paddingHorizontal: 15 },
  cancelButtonText: {
    color: COLORS.secondary,
    fontSize: 13,
    fontWeight: "700",
  },
  bankSheet: {
    width: "100%",
    maxHeight: "82%",
    backgroundColor: COLORS.white,
    borderRadius: 23,
    paddingTop: 9,
    paddingHorizontal: 17,
    paddingBottom: 15,
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: 4,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginBottom: 15,
  },
  bankHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  bankHeaderIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  bankHeaderCopy: { flex: 1, gap: 3 },
  bankTitle: { color: COLORS.heading, fontSize: 17, fontWeight: "900" },
  bankSubtitle: { color: COLORS.secondary, fontSize: 12 },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  bankList: { flexGrow: 0, marginTop: 5 },
  bankListContent: { paddingBottom: 6 },
  bankItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  bankLogoWrap: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  bankLogo: { width: 31, height: 31 },
  bankInfo: { flex: 1, gap: 3 },
  bankShortName: { color: COLORS.heading, fontSize: 13, fontWeight: "900" },
  bankName: { color: COLORS.secondary, fontSize: 11 },
  bankLoading: {
    minHeight: 170,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  bankCancel: {
    marginTop: 12,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  bankCancelText: { color: COLORS.secondary, fontSize: 13, fontWeight: "800" },
});
