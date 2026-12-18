import DebtHeader from "../../../Components/Technician/TechDebtPaymentManage/DebtHeader";
import DebtSummary from "../../../Components/Technician/TechDebtPaymentManage/DebtSummary";
import DebtPaymentModal from "../../../Components/Technician/TechDebtPaymentManage/DebtPaymentModal";
import DebtNoticeModal from "../../../Components/Technician/TechDebtPaymentManage/DebtNoticeModal";
import { styles } from "../../../Components/Technician/TechDebtPaymentManage/styles";
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
  useRef,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  FlatList,
  Image,
  ActivityIndicator,
  Linking,
  StatusBar,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import api, { apiGet, apiPost, getUser, getToken } from "../../../utils/api";
export default function TechDebtPaymentManage({ navigation, route }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingBank, setLoadingBank] = useState(false);
  const [paying, setPaying] = useState(false);
  const paymentLock = useRef(false);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [loadingMethods, setLoadingMethods] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [walletPin, setWalletPin] = useState("");
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankList, setBankList] = useState([]);
  const [selectedBank, setSelectedBank] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [notice, setNotice] = useState(null);
  const [pendingNotice, setPendingNotice] = useState(null);
  const showNotice = (type, title, message, onClose = null) => {
    const next = { type, title, message: String(message || ""), onClose };
    if (showBankModal) {
      setPendingNotice(next);
      setShowBankModal(false);
    } else {
      setNotice(next);
    }
  };
  const dismissNotice = () => {
    const callback = notice?.onClose;
    setNotice(null);
    if (typeof callback === "function") callback();
  };
  useEffect(() => {
    if (!showBankModal && pendingNotice) {
      const timer = setTimeout(() => {
        setNotice(pendingNotice);
        setPendingNotice(null);
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [showBankModal, pendingNotice]);
  const debt = Number(profile?.technician_debt || 0);
  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  };
  const getAuthInfo = async () => {
    const [token, user] = await Promise.all([getToken(), getUser()]);
    if (!token || !user) throw new Error("Không tìm thấy thông tin đăng nhập");
    const technicianId =
      user.id_technician ??
      user.idTechnician ??
      user.id_user ??
      user.idUser ??
      user.id;
    if (!technicianId)
      throw new Error("Không tìm thấy ID kỹ thuật viên trong user");
    return { token, user, id_user: String(technicianId) };
  };
  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const { id_user } = await getAuthInfo();
      const result = await apiGet(
        `/technician/profile/id=${encodeURIComponent(id_user)}`,
      );
      if (!result?.data) {
        throw new Error("Không có dữ liệu kỹ thuật viên");
      }
      setProfile(result.data);
      setPayAmount(String(result.data.technician_debt || 0));
    } catch (error) {
      showNotice(
        "error",
        "Lỗi",
        error.message || "Không thể tải thông tin công nợ",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);
  const getMethodCode = (method) => {
    const value = String(
      method?.code ?? method?.name_method ?? method?.nameMethod ?? "",
    )
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "");
    if (value.includes("VNPAY")) return "VNPAY";
    if (value.includes("KINGTECHPAY")) return "KINGTECH_PAY";
    return value;
  };
  const fetchPaymentMethods = async () => {
    setLoadingMethods(true);
    try {
      await getAuthInfo();
      const result = await apiGet("/paymentmethod/");
      const data = result?.data ?? result;
      const raw = Array.isArray(data)
        ? data
        : Array.isArray(data?.content)
          ? data.content
          : Array.isArray(data?.data)
            ? data.data
            : [];
      const filtered = raw.filter((item) =>
        ["VNPAY", "KINGTECH_PAY"].includes(getMethodCode(item)),
      );
      setPaymentMethods(filtered);
      if (!filtered.length)
        throw new Error(
          "API không trả về VNPAY hoặc KINGTECH_PAY. Kiểm tra log PAYMENT METHODS RESPONSE để xem code thực tế.",
        );
    } catch (error) {
      setPaymentMethods([]);
      showNotice(
        "error",
        "Không tải được phương thức thanh toán",
        error.message || "Vui lòng thử lại",
      );
    } finally {
      setLoadingMethods(false);
    }
  };
  const selectPaymentMethod = async (method) => {
    if (paymentLock.current) return;

    const code = getMethodCode(method);

    const methodId = method?.id_method ?? method?.idMethod ?? method?.id;

    if (methodId == null || !String(methodId).trim()) {
      showNotice(
        "warning",
        "Thông báo",
        "Không tìm thấy ID phương thức thanh toán",
      );
      return;
    }

    setSelectedMethod({
      ...method,
      id_method: String(methodId),
    });

    setSelectedBank(null);
    setWalletPin("");

    if (code === "VNPAY" && !bankList.length) {
      await fetchBanks();
    }
  };

  const fetchBanks = async () => {
    try {
      setLoadingBank(true);
      const response = await fetch("https://api.vietqr.io/v2/banks");
      if (!response.ok) {
        throw new Error("Không thể kết nối VietQR");
      }
      const result = await response.json();
      if (result.code === "00" && Array.isArray(result.data)) {
        const banks = result.data.filter((bank) => bank.code !== "NCB");
        const ncb = {
          id: 999,
          name: "Ngân hàng Quốc Dân",
          shortName: "NCB",
          code: "NCB",
          logo: "https://api.vietqr.io/img/NCB.png",
        };
        setBankList([ncb, ...banks]);
      } else {
        setBankList([]);
        showNotice(
          "warning",
          "Thông báo",
          "Không lấy được danh sách ngân hàng",
        );
      }
    } catch (error) {
      setBankList([]);
      showNotice("error", "Lỗi", "Không thể tải danh sách ngân hàng");
    } finally {
      setLoadingBank(false);
    }
  };
  const openPaymentDebt = async () => {
    if (!profile) return;
    if (debt <= 0) {
      showNotice(
        "warning",
        "Thông báo",
        "Bạn hiện không có công nợ cần thanh toán",
      );
      return;
    }
    setSelectedBank(null);
    setSelectedMethod(null);
    setWalletPin("");
    setPayAmount(String(debt));
    setShowBankModal(true);
    await fetchPaymentMethods();
  };
  const handleSelectBank = (bank) => {
    setSelectedBank(bank);
  };
  const closeBankModal = () => {
    if (paying) return;
    setShowBankModal(false);
    setSelectedBank(null);
    setWalletPin("");
  };
  const handlePaymentDebt = async () => {
    if (paymentLock.current) return;
    const methodCode = getMethodCode(selectedMethod);
    if (!["VNPAY", "KINGTECH_PAY"].includes(methodCode)) {
      showNotice(
        "warning",
        "Thông báo",
        "Vui lòng chọn phương thức thanh toán",
      );
      return;
    }
    if (methodCode === "VNPAY" && !selectedBank) {
      showNotice("warning", "Thông báo", "Vui lòng chọn ngân hàng");
      return;
    }
    if (methodCode === "KINGTECH_PAY" && !/^\d{6}$/.test(walletPin)) {
      showNotice("warning", "Thông báo", "Vui lòng nhập PIN ví gồm 6 chữ số");
      return;
    }
    const methodId = selectedMethod?.id_method;

    if (methodId == null || !String(methodId).trim()) {
      showNotice(
        "warning",
        "Thông báo",
        "Không tìm thấy ID phương thức thanh toán",
      );
      return;
    }
    const amount = Number(payAmount);
    if (
      !payAmount ||
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      amount > debt
    ) {
      showNotice(
        "warning",
        "Thông báo",
        "Số tiền phải là số nguyên dương và không vượt quá công nợ",
      );
      return;
    }
    paymentLock.current = true;
    try {
      setPaying(true);
      const { id_user } = await getAuthInfo();
      if (methodCode === "VNPAY") {
        const payload = {
          bank: selectedBank.code,
          amount,
          id_technician: String(id_user),
          userAgent: "mobile",
          idMethod: String(methodId),
        };
        // Backend VNPAY trả về URL dạng text/plain.
        const response = await api.post("/technician/payment/debt/", payload, {
          headers: { Accept: "text/plain" },
          responseType: "text",
        });
        const paymentUrl = String(response.data || "").trim();
        if (!/^https:\/\//i.test(paymentUrl)) {
          throw new Error("Đường dẫn thanh toán VNPAY không hợp lệ");
        }
        const canOpen = await Linking.canOpenURL(paymentUrl);
        if (!canOpen)
          throw new Error("Thiết bị không thể mở đường dẫn thanh toán");
        setShowBankModal(false);
        await Linking.openURL(paymentUrl);
        return;
      }
      // Lấy ví của người đăng nhập để xác minh PIN.
      const walletJson = await apiGet("/wallet/my-wallets");
      const walletData = walletJson?.data ?? walletJson;
      const walletId =
        walletData?.walletId ?? walletData?.idWallet ?? walletData?.id;
      if (!walletId)
        throw new Error("Không tìm thấy walletId của ví KingTech Pay");
      const query = `paymentCode=${encodeURIComponent(walletPin)}&walletId=${encodeURIComponent(walletId)}`;
      const verifyJson = await apiPost(`/wallet/payment/code?${query}`, {});
      const verified = verifyJson === true || verifyJson?.data === true;
      if (!verified) throw new Error("Mã PIN ví không chính xác");
      // Payload đúng với PaymentDebtByKingTechPayRequest.
      // Backend phải tự xác minh lại PIN và quyền sở hữu ví khi trừ tiền.
      const payload = {
        technicianId: String(id_user),
        amount: Number(amount),
        paymentId: String(methodId),
      };
      const result = await apiPost("/technician/payment/pay", payload);
      const body =
        result?.data && typeof result.data === "object" ? result.data : result;
      const status = body?.httpStatus ?? result?.httpStatus ?? result?.status;
      if (
        result === false ||
        body?.success === false ||
        result?.success === false ||
        (status != null &&
          !["OK", "200", "201", "204", "CREATED", "NO_CONTENT"].includes(
            String(status).toUpperCase(),
          ))
      ) {
        throw new Error(
          body?.message || result?.message || "Thanh toán không thành công",
        );
      }
      if (
        result == null ||
        (status == null &&
          body?.success !== true &&
          result?.success !== true &&
          result !== true &&
          !["success", "thành công"].includes(
            String(body?.message ?? "")
              .trim()
              .toLowerCase(),
          ))
      ) {
        throw new Error(
          "Chưa xác nhận được kết quả thanh toán. Hãy kiểm tra công nợ trước khi thử lại.",
        );
      }
      setShowBankModal(false);
      setWalletPin("");
      showNotice(
        "success",
        "Thanh toán thành công",
        result?.message || "Yêu cầu thanh toán đã được xử lý",
        fetchProfile,
      );
    } catch (error) {
      // Không ghi log đối tượng lỗi có thể chứa PIN hoặc token.
      showNotice(
        "error",
        "Thanh toán thất bại",
        error.response?.data?.message ||
          error.message ||
          "Không thể thực hiện thanh toán",
      );
    } finally {
      paymentLock.current = false;
      setPaying(false);
    }
  };
  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar
        backgroundColor="#FFFFFF"
        barStyle="dark-content"
        translucent={false}
      />
      <DebtHeader navigation={navigation} />
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6600" />
          <Text style={styles.loadingText}>Đang tải thông tin công nợ...</Text>
        </View>
      ) : !profile ? (
        <View style={styles.loadingContainer}>
          <Ionicons name="alert-circle-outline" size={45} color="#FF6600" />
          <Text style={styles.errorTitle}>Không thể tải thông tin</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchProfile}>
            <Text style={styles.retryButtonText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <DebtSummary
          profile={profile}
          debt={debt}
          formatCurrency={formatCurrency}
          openPaymentDebt={openPaymentDebt}
        />
      )}
      <DebtPaymentModal
        {...{
          showBankModal,
          closeBankModal,
          paying,
          payAmount,
          setPayAmount,
          debt,
          formatCurrency,
          loadingMethods,
          paymentMethods,
          fetchPaymentMethods,
          getMethodCode,
          selectedMethod,
          selectPaymentMethod,
          bankList,
          loadingBank,
          selectedBank,
          handleSelectBank,
          walletPin,
          setWalletPin,
          handlePaymentDebt,
        }}
      />
      <DebtNoticeModal notice={notice} dismissNotice={dismissNotice} />
    </SafeAreaView>
  );
}
