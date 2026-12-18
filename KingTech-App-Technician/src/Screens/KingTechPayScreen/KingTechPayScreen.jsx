import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { getVietQRBanks } from "../../Components/Kingtechpay/walletApi";
import api, { getToken } from "../../utils/api";
import {
  C,
  getId,
  getBankId,
  extract,
  lookupFailure,
  errorMessage,
} from "../../Components/Kingtechpay/walletUtils";
import { s } from "../../Components/Kingtechpay/walletStyles";
import WalletHeader from "../../Components/Kingtechpay/WalletHeader";
import WalletBalanceCard from "../../Components/Kingtechpay/WalletBalanceCard";
import WalletNotice from "../../Components/Kingtechpay/WalletNotice";
import WalletSecuritySection from "../../Components/Kingtechpay/WalletSecuritySection";
import LinkedBanksSection from "../../Components/Kingtechpay/LinkedBanksSection";
import WalletTransactionSection from "../../Components/Kingtechpay/WalletTransactionSection";
import PinModal from "../../Components/Kingtechpay/PinModal";
import BankPicker from "../../Components/Kingtechpay/BankPicker";
import BankLinkModal from "../../Components/Kingtechpay/BankLinkModal";
import RemoveBankModal from "../../Components/Kingtechpay/RemoveBankModal";
import WalletMoneySection from "../../Components/Kingtechpay/WalletMoneySection";
import WalletMoneyModal from "../../Components/Kingtechpay/WalletMoneyModal";
// API chung cho các thao tác ví; trả về Axios response để tương thích res.data.
const request = async (method, path, data) => {
  const token = await getToken();
  if (!token) throw new Error("Bạn chưa đăng nhập.");
  return api({ method, url: path, data, timeout: 15000 });
};

export default function KingTechPayScreen({ navigation }) {
  const [wallet, setWallet] = useState(null);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [modal, setModal] = useState(null); // createPin | changePin | bank | confirmRemove
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [oldPin, setOldPin] = useState("");
  const [bankBin, setBankBin] = useState("");
  const [availableBanks, setAvailableBanks] = useState([]);
  const [bankListLoading, setBankListLoading] = useState(false);
  const [bankListError, setBankListError] = useState("");
  const [bankPickerVisible, setBankPickerVisible] = useState(false);
  const [bankSearch, setBankSearch] = useState("");
  const [selectedBank, setSelectedBank] = useState(null);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [verified, setVerified] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [removeTarget, setRemoveTarget] = useState(null);
  const [moneyAmount, setMoneyAmount] = useState("");
  const [moneyBankId, setMoneyBankId] = useState("");
  const [moneyPin, setMoneyPin] = useState("");
  const [moneyResult, setMoneyResult] = useState(null);
  const [moneyKey, setMoneyKey] = useState(null);
  const [moneyPayloadSignature, setMoneyPayloadSignature] = useState(null);

  const walletId = getId(wallet);

  const loadWallet = useCallback(async () => {
    const res = await request("get", "/wallet/my-wallets");
    const data = extract(res.data);
    if (!data || typeof data !== "object" || Array.isArray(data)) {
      setWallet(null);
      throw new Error("API không trả về thông tin ví hợp lệ.");
    }
    const id = getId(data);
    if (!id) {
      setWallet(null);
      throw new Error(
        "API WalletResponse chưa trả về walletId (hoặc idWallet/id).",
      );
    }
    setWallet(data);
    return id;
  }, [request]);

  const loadBanks = useCallback(
    async (id) => {
      if (!id) {
        setBanks([]);
        return;
      }
      const res = await request(
        "get",
        `/wallet/${encodeURIComponent(id)}/banks`,
      );
      const raw = extract(res.data);
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.content)
          ? raw.content
          : [];
      setBanks(list);
    },
    [request],
  );

  const reload = useCallback(async () => {
    setNotice("");
    try {
      const id = await loadWallet();
      await loadBanks(id);
    } catch (e) {
      setWallet(null);
      setBanks([]);
      setNotice(e?.response ? errorMessage(e) : e?.message || errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [loadWallet, loadBanks]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      reload();
    }, [reload]),
  );
  const refresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  // VietQR công khai: chọn ngân hàng -> tự lấy BIN và code.
  const fetchAvailableBanks = async () => {
    setBankListLoading(true);
    setBankListError("");
    try {
      const res = await getVietQRBanks();
      const items = res.data?.data;
      if (!Array.isArray(items) || items.length === 0) {
        throw new Error("Danh sách ngân hàng trống");
      }
      const normalized = items
        .filter((item) => item?.bin && item?.code)
        .map((item) => ({
          id: String(item.id ?? item.bin),
          bin: String(item.bin),
          code: String(item.code),
          name: String(item.name ?? ""),
          shortName: String(item.shortName ?? item.short_name ?? item.code),
          logo: item.logo || null,
        }))
        .sort((a, b) => a.shortName.localeCompare(b.shortName, "vi"));
      setAvailableBanks(normalized);
    } catch (e) {
      setBankListError("Không tải được danh sách ngân hàng. Vui lòng thử lại.");
    } finally {
      setBankListLoading(false);
    }
  };

  const chooseBank = (item) => {
    setSelectedBank(item);
    setBankBin(item.bin);
    setBankCode(item.code);
    setVerified(false);
    setLookupError("");
    setAccountName("");
    setBankPickerVisible(false);
    setBankSearch("");
    setNotice("");
  };

  const filteredBanks = availableBanks.filter((item) => {
    const q = bankSearch.trim().toLocaleLowerCase("vi");
    return (
      !q ||
      `${item.shortName} ${item.name} ${item.code} ${item.bin}`
        .toLocaleLowerCase("vi")
        .includes(q)
    );
  });

  const closeModal = () => {
    if (busy) return;
    setModal(null);
    setPin("");
    setConfirmPin("");
    setOldPin("");
    setBankBin("");
    setBankCode("");
    setSelectedBank(null);
    setBankPickerVisible(false);
    setBankSearch("");
    setAccountNumber("");
    setAccountName("");
    setVerified(false);
    setLookupError("");
    setRemoveTarget(null);
    setMoneyAmount("");
    setMoneyBankId("");
    setMoneyPin("");
    setMoneyResult(null);
    setMoneyKey(null);
    setMoneyPayloadSignature(null);
  };

  const submitPin = async () => {
    if (!/^\d{6}$/.test(pin)) {
      setNotice("Mã PIN phải gồm đúng 6 chữ số.");
      return;
    }
    if (pin !== confirmPin) {
      setNotice("Mã PIN xác nhận không khớp.");
      return;
    }
    if (modal === "changePin" && !/^\d{6}$/.test(oldPin)) {
      setNotice("Nhập mã PIN hiện tại gồm 6 số.");
      return;
    }
    if (modal === "changePin" && oldPin === pin) {
      setNotice("Mã PIN mới phải khác mã PIN cũ.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      if (modal === "createPin") {
        await request("post", `/wallet/${encodeURIComponent(walletId)}/pin`, {
          pin,
        });
      } else {
        await request("put", `/wallet/${encodeURIComponent(walletId)}/pin`, {
          oldPin,
          newPin: pin,
        });
      }
      setModal(null);
      setPin("");
      setConfirmPin("");
      setOldPin("");
      await reload();
      setNotice("Cập nhật mã PIN thành công.");
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const lookupBank = async () => {
    if (
      !walletId ||
      !selectedBank ||
      !/^\d{4,19}$/.test(accountNumber.trim())
    ) {
      setNotice("Vui lòng chọn ngân hàng và nhập số tài khoản.");
      return;
    }
    setBusy(true);
    setNotice("");
    setVerified(false);
    setLookupError("");
    setAccountName("");
    try {
      const res = await request(
        "post",
        `/wallet/${encodeURIComponent(walletId)}/bank/lookup`,
        {
          bankBin: bankBin.trim(),
          bankCode: bankCode.trim(),
          accountNumber: accountNumber.trim(),
        },
      );
      const data = extract(res.data);
      const rawName =
        typeof data === "string"
          ? data
          : (data?.accountName ?? data?.name ?? data?.data?.accountName ?? "");
      const name = typeof rawName === "string" ? rawName.trim() : "";
      if (!name)
        throw new Error(
          "Không nhận được tên chủ tài khoản từ dịch vụ tra cứu.",
        );
      setAccountName(name);
      setVerified(true);
      setNotice(
        "Đã tra cứu được tên chủ tài khoản. Vui lòng kiểm tra trước khi liên kết.",
      );
    } catch (e) {
      const message = lookupFailure(e);
      setLookupError(message);
      setNotice("");
    } finally {
      setBusy(false);
    }
  };

  const linkBank = async () => {
    if (!walletId || !selectedBank || !verified || !accountName) {
      setNotice("Hãy tra cứu tài khoản ngân hàng trước.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      await request(
        "post",
        `/wallet/${encodeURIComponent(walletId)}/bank/link`,
        {
          bankBin: bankBin.trim(),
          bankCode: bankCode.trim(),
          accountNumber: accountNumber.trim(),
          accountName,
        },
      );
      setModal(null);
      setBankBin("");
      setBankCode("");
      setAccountNumber("");
      setAccountName("");
      setVerified(false);
      await loadBanks(walletId);
      setNotice("Liên kết ngân hàng thành công.");
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const removeBank = async () => {
    if (busy) return;
    const id = getBankId(removeTarget);
    if (!walletId) {
      setNotice("Không xác định được ví.");
      return;
    }
    if (!id) {
      setNotice(
        "API danh sách ngân hàng chưa trả về ID liên kết. Hãy bổ sung id trong BankAccountResponse của backend.",
      );
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      await request(
        "delete",
        `/wallet/${encodeURIComponent(walletId)}/banks/${encodeURIComponent(id)}`,
      );
      setModal(null);
      setRemoveTarget(null);
      await loadBanks(walletId);
      setNotice("Đã hủy liên kết ngân hàng.");
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const showBank = () => {
    setNotice("");
    setModal("bank");
    setSelectedBank(null);
    setBankBin("");
    setBankCode("");
    setAccountNumber("");
    setAccountName("");
    setVerified(false);
    setBankPickerVisible(false);
    if (!availableBanks.length) fetchAvailableBanks();
  };
  const showPin = (kind) => {
    setNotice("");
    setModal(kind);
  };
  const openMoney = (kind) => {
    setNotice("");
    setMoneyAmount("");
    setMoneyBankId("");
    setMoneyPin("");
    setMoneyResult(null);
    setMoneyKey(null);
    setMoneyPayloadSignature(null);
    setModal(kind);
  };

  // Tạo khóa một lần cho cùng payload để có thể retry an toàn khi mạng lỗi.
  const makeMoneyKey = () =>
    `wallet-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;

  const submitMoney = async () => {
    if (busy || !walletId) return;
    const amount = Number(moneyAmount);
    if (!moneyAmount || !Number.isSafeInteger(amount) || amount < 10000) {
      setNotice(
        "Số tiền phải từ 10.000 VNĐ trở lên và không có phần thập phân.",
      );
      return;
    }
    const withdrawing = modal === "withdraw";
    if (withdrawing && (!moneyBankId || !/^\d{6}$/.test(moneyPin))) {
      setNotice("Vui lòng chọn ngân hàng liên kết và nhập PIN gồm 6 số.");
      return;
    }
    if (withdrawing && Number(wallet?.balance ?? 0) < amount) {
      setNotice("Số dư ví không đủ để tạo yêu cầu rút tiền.");
      return;
    }
    const signature = JSON.stringify({
      mode: modal,
      amount,
      bankAccountId: moneyBankId,
    });
    const key =
      moneyPayloadSignature === signature && moneyKey
        ? moneyKey
        : makeMoneyKey();
    setMoneyKey(key);
    setMoneyPayloadSignature(signature);
    setBusy(true);
    setNotice("");
    try {
      const body = withdrawing
        ? {
            amount,
            idempotencyKey: key,
            bankAccountId: moneyBankId,
            pin: moneyPin,
          }
        : {
            amount,
            idempotencyKey: key,
            bankAccountId: moneyBankId,
          };
      const res = await request(
        "post",
        `/wallet/${encodeURIComponent(walletId)}/${withdrawing ? "withdraw" : "deposit"}`,
        body,
      );
      const data = extract(res.data);
      setMoneyResult(
        data && typeof data === "object" ? data : { status: "PENDING" },
      );
      setMoneyPin("");
      // Tải lại số dư, không tự cộng/trừ ở client.
      try {
        await loadWallet();
      } catch (refreshError) {
        console.log("WALLET REFRESH:", refreshError?.message);
      }
    } catch (e) {
      setNotice(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const openHistory = () =>
    navigation.navigate("WalletTransactions", { walletId });

  return (
    <SafeAreaView style={s.safe} edges={["top"]}>
      <StatusBar backgroundColor={C.bg} barStyle="dark-content" />
      <ScrollView
        style={s.screen}
        contentContainerStyle={{ paddingBottom: 38 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            colors={[C.orange]}
          />
        }
      >
        <WalletHeader onBack={() => navigation.goBack()} />
        <WalletBalanceCard wallet={wallet} loading={loading} />
        <WalletMoneySection
          wallet={wallet}
          onDeposit={() => openMoney("deposit")}
          onWithdraw={() => openMoney("withdraw")}
        />
        <WalletNotice notice={notice} onClose={() => setNotice("")} />
        {!wallet && !loading && (
          <TouchableOpacity style={s.retry} onPress={reload}>
            <Ionicons name="refresh" size={17} color={C.orange} />
            <Text style={s.retryText}>Tải lại thông tin ví</Text>
          </TouchableOpacity>
        )}
        <WalletSecuritySection wallet={wallet} onShowPin={showPin} />
        <LinkedBanksSection
          wallet={wallet}
          banks={banks}
          onAdd={showBank}
          onRemove={(bank) => {
            setRemoveTarget(bank);
            setModal("confirmRemove");
            setNotice("");
          }}
        />
        <WalletTransactionSection wallet={wallet} onHistory={openHistory} />
        <Text style={s.footer}>KingTech Pay · Bảo vệ tài khoản của bạn</Text>
      </ScrollView>

      <Modal
        visible={!!modal}
        transparent
        animationType="slide"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={s.overlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable style={s.backdrop} onPress={closeModal} />
          <View style={s.sheet}>
            <View style={s.sheetHeader}>
              <Text style={s.sheetTitle}>
                {modal === "createPin"
                  ? "Thiết lập mã PIN"
                  : modal === "changePin"
                    ? "Thay đổi mã PIN"
                    : modal === "bank"
                      ? "Liên kết ngân hàng"
                      : modal === "deposit"
                        ? "Nạp tiền vào ví"
                        : modal === "withdraw"
                          ? "Rút tiền về ngân hàng"
                          : "Hủy liên kết ngân hàng"}
              </Text>
              <TouchableOpacity onPress={closeModal} disabled={busy}>
                <Ionicons name="close-circle" size={26} color="#A1AAB8" />
              </TouchableOpacity>
            </View>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {modal === "createPin" || modal === "changePin" ? (
                <PinModal
                  modal={modal}
                  pin={pin}
                  setPin={setPin}
                  confirmPin={confirmPin}
                  setConfirmPin={setConfirmPin}
                  oldPin={oldPin}
                  setOldPin={setOldPin}
                  busy={busy}
                  onSubmit={submitPin}
                />
              ) : null}
              {modal === "bank" && bankPickerVisible && (
                <BankPicker
                  bankSearch={bankSearch}
                  setBankSearch={setBankSearch}
                  bankListLoading={bankListLoading}
                  bankListError={bankListError}
                  filteredBanks={filteredBanks}
                  selectedBank={selectedBank}
                  onChoose={chooseBank}
                  onClose={() => {
                    setBankPickerVisible(false);
                    setBankSearch("");
                  }}
                  onReload={fetchAvailableBanks}
                />
              )}
              {modal === "bank" && !bankPickerVisible && (
                <BankLinkModal
                  selectedBank={selectedBank}
                  bankBin={bankBin}
                  bankCode={bankCode}
                  accountNumber={accountNumber}
                  onAccountChange={(v) => {
                    setAccountNumber(v.replace(/\D/g, ""));
                    setVerified(false);
                    setLookupError("");
                    setAccountName("");
                  }}
                  lookupError={lookupError}
                  verified={verified}
                  accountName={accountName}
                  busy={busy}
                  onChooseBank={() => {
                    setBankPickerVisible(true);
                    if (!availableBanks.length && !bankListLoading)
                      fetchAvailableBanks();
                  }}
                  onLookup={lookupBank}
                  onLink={linkBank}
                />
              )}
              {modal === "confirmRemove" && (
                <RemoveBankModal
                  removeTarget={removeTarget}
                  busy={busy}
                  onRemove={removeBank}
                />
              )}
              {(modal === "deposit" || modal === "withdraw") && (
                <WalletMoneyModal
                  mode={modal}
                  amount={moneyAmount}
                  onAmountChange={(v) => {
                    setMoneyAmount(v);
                    setMoneyResult(null);
                    setMoneyKey(null);
                    setMoneyPayloadSignature(null);
                    setNotice("");
                  }}
                  banks={banks}
                  selectedBankId={moneyBankId}
                  onSelectBank={(v) => {
                    setMoneyBankId(v);
                    setMoneyKey(null);
                    setMoneyPayloadSignature(null);
                    setNotice("");
                  }}
                  pin={moneyPin}
                  onPinChange={setMoneyPin}
                  busy={busy}
                  onSubmit={submitMoney}
                  result={moneyResult}
                />
              )}
              {!!notice && <Text style={s.modalNotice}>{notice}</Text>}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}
