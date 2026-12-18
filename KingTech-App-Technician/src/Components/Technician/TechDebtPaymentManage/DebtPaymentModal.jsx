import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Image,
  ActivityIndicator,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./styles";
export default function DebtPaymentModal({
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
}) {
  const renderBankItem = ({ item }) => {
    const isSelected = selectedBank?.code === item.code;
    return (
      <TouchableOpacity
        style={[styles.bankItem, isSelected && styles.bankItemSelected]}
        disabled={paying}
        onPress={() => handleSelectBank(item)}
        activeOpacity={0.7}
      >
        <Image
          source={{ uri: item.logo }}
          style={styles.bankLogo}
          resizeMode="contain"
        />
        <View style={styles.bankInfo}>
          <Text style={styles.bankShortName}>{item.shortName}</Text>
          <Text style={styles.bankName}>{item.name}</Text>
        </View>
        <View
          style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}
        >
          {isSelected && <View style={styles.radioInner} />}
        </View>
      </TouchableOpacity>
    );
  };
  return (
    <Modal
      visible={showBankModal}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent={Platform.OS === "android"}
      onRequestClose={closeBankModal}
    >
      <KeyboardAvoidingView
        style={styles.modalOverlay}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <SafeAreaView edges={["bottom"]} style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Thanh toán công nợ</Text>
              <Text style={styles.modalSubtitle}>
                Chọn phương thức thanh toán để tiếp tục
              </Text>
            </View>
            <TouchableOpacity onPress={closeBankModal} disabled={paying}>
              <Ionicons name="close-circle" size={27} color="#64748B" />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            keyboardShouldPersistTaps="always"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.amountContainer}>
              <Text style={styles.inputLabel}>Số tiền thanh toán</Text>
              <View style={styles.amountInputWrapper}>
                <TextInput
                  style={styles.amountInput}
                  value={payAmount}
                  returnKeyType="done"
                  onChangeText={(value) => {
                    setPayAmount(value.replace(/[^0-9]/g, ""));
                  }}
                  placeholder="Nhập số tiền"
                  keyboardType="numeric"
                  editable={!paying}
                  maxLength={15}
                />
                <Text style={styles.currencyText}>VND</Text>
              </View>
              <View style={styles.amountFooter}>
                <Text style={styles.amountHint}>Công nợ tối đa</Text>
                <Text style={styles.amountMax}>{formatCurrency(debt)}</Text>
              </View>
              {Number(payAmount) > debt && (
                <Text style={styles.errorText}>
                  Số tiền vượt quá công nợ hiện tại!
                </Text>
              )}
            </View>

            <View style={styles.bankTitleRow}>
              <Text style={styles.inputLabel}>Phương thức thanh toán</Text>
            </View>
            {loadingMethods ? (
              <ActivityIndicator
                color="#FF6600"
                style={{ marginVertical: 20 }}
              />
            ) : paymentMethods.length === 0 ? (
              <TouchableOpacity
                onPress={fetchPaymentMethods}
                style={{ paddingVertical: 14, alignItems: "center" }}
              >
                <Text style={styles.emptyText}>
                  Không tải được phương thức thanh toán. Nhấn để thử lại
                </Text>
                <Ionicons name="refresh" size={22} color="#FF6600" />
              </TouchableOpacity>
            ) : (
              paymentMethods.map((method) => {
                const code = getMethodCode(method);
                const active = getMethodCode(selectedMethod) === code;
                return (
                  <TouchableOpacity
                    key={String(method.id_method ?? code)}
                    style={[styles.bankItem, active && styles.bankItemSelected]}
                    disabled={paying}
                    onPress={() => selectPaymentMethod(method)}
                  >
                    <Ionicons
                      name={
                        code === "VNPAY" ? "card-outline" : "wallet-outline"
                      }
                      size={25}
                      color="#FF6600"
                      style={{ marginRight: 12 }}
                    />
                    <View style={styles.bankInfo}>
                      <Text style={styles.bankShortName}>
                        {code === "VNPAY" ? "VNPAY" : "KingTech Pay"}
                      </Text>
                      <Text style={styles.bankName}>
                        {code === "VNPAY"
                          ? "Thanh toán qua ngân hàng"
                          : "Thanh toán bằng số dư ví"}
                      </Text>
                    </View>
                    <Ionicons
                      name={active ? "radio-button-on" : "radio-button-off"}
                      size={22}
                      color="#FF6600"
                    />
                  </TouchableOpacity>
                );
              })
            )}
            {getMethodCode(selectedMethod) === "VNPAY" && (
              <>
                <View style={styles.bankTitleRow}>
                  <Text style={styles.inputLabel}>Chọn ngân hàng</Text>
                  <Text style={styles.bankCount}>
                    {bankList.length} ngân hàng
                  </Text>
                </View>
                {loadingBank ? (
                  <View style={styles.bankLoading}>
                    <ActivityIndicator size="large" color="#FF6600" />
                    <Text style={styles.loadingText}>
                      Đang tải ngân hàng...
                    </Text>
                  </View>
                ) : (
                  <View>
                    {bankList.length ? (
                      bankList.map((item) => (
                        <React.Fragment key={String(item.code)}>
                          {renderBankItem({ item })}
                        </React.Fragment>
                      ))
                    ) : (
                      <Text style={styles.emptyText}>
                        Không có dữ liệu ngân hàng
                      </Text>
                    )}
                  </View>
                )}
                {selectedBank && (
                  <View style={styles.selectedBankInfo}>
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color="#16A34A"
                    />
                    <Text style={styles.selectedBankText}>
                      Đã chọn: {selectedBank.shortName}
                    </Text>
                  </View>
                )}
              </>
            )}
            {getMethodCode(selectedMethod) === "KINGTECH_PAY" && (
              <View style={{ marginBottom: 14 }}>
                <Text style={styles.inputLabel}>Mã PIN ví KingTech Pay</Text>
                <TextInput
                  style={[
                    styles.amountInputWrapper,
                    { height: 48, marginTop: 8 },
                  ]}
                  placeholder="Nhập 6 chữ số PIN"
                  keyboardType="number-pad"
                  secureTextEntry
                  maxLength={6}
                  value={walletPin}
                  editable={!paying}
                  onChangeText={(value) =>
                    setWalletPin(value.replace(/\D/g, ""))
                  }
                />
              </View>
            )}
          </ScrollView>
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={closeBankModal}
              disabled={paying}
            >
              <Text style={styles.cancelButtonText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmButton,
                (!selectedMethod ||
                  (getMethodCode(selectedMethod) === "VNPAY" &&
                    (!selectedBank || loadingBank)) ||
                  (getMethodCode(selectedMethod) === "KINGTECH_PAY" &&
                    !/^\d{6}$/.test(walletPin)) ||
                  paying ||
                  !payAmount ||
                  !Number.isInteger(Number(payAmount)) ||
                  Number(payAmount) <= 0 ||
                  Number(payAmount) > debt) &&
                  styles.disabledButton,
              ]}
              onPress={handlePaymentDebt}
              disabled={
                !selectedMethod ||
                (getMethodCode(selectedMethod) === "VNPAY" &&
                  (!selectedBank || loadingBank)) ||
                (getMethodCode(selectedMethod) === "KINGTECH_PAY" &&
                  !/^\d{6}$/.test(walletPin)) ||
                paying ||
                !payAmount ||
                !Number.isInteger(Number(payAmount)) ||
                Number(payAmount) <= 0 ||
                Number(payAmount) > debt
              }
            >
              {paying ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="card-outline" size={19} color="#FFFFFF" />
                  <Text style={styles.confirmButtonText}>Thanh toán</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
