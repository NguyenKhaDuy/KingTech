import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { s } from "./walletStyles";
import { C, money, getBankId } from "./walletUtils";
import WalletField from "./WalletField";
export default function BankLinkModal({
  selectedBank,
  bankBin,
  bankCode,
  accountNumber,
  onAccountChange,
  lookupError,
  verified,
  accountName,
  busy,
  onChooseBank,
  onLookup,
  onLink,
}) {
  return (
    <>
      <>
        <Text style={s.sheetHint}>
          Chọn ngân hàng và nhập số tài khoản. Mã BIN và mã ngân hàng được tự
          động lấy từ VietQR, bạn không cần nhập thủ công.
        </Text>
        <Text style={s.fieldLabel}>Ngân hàng</Text>
        <TouchableOpacity
          style={s.bankSelect}
          onPress={() => {
            onChooseBank();
          }}
          activeOpacity={0.8}
        >
          <View style={s.bankSelectIcon}>
            <Ionicons name="business-outline" size={21} color={C.orange} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={selectedBank ? s.bankSelectName : s.bankPlaceholder}>
              {selectedBank ? selectedBank.shortName : "Chọn ngân hàng"}
            </Text>
            {!!selectedBank && (
              <Text style={s.bankSelectSub} numberOfLines={1}>
                {selectedBank.name}
              </Text>
            )}
          </View>
          <Ionicons name="chevron-down" size={20} color={C.gray} />
        </TouchableOpacity>
        {!!selectedBank && (
          <Text style={s.autoBankInfo}>
            BIN: {bankBin} • Mã ngân hàng: {bankCode}
          </Text>
        )}
        <WalletField
          label="Số tài khoản"
          value={accountNumber}
          onChangeText={(v) => {
            onAccountChange(v);
          }}
          placeholder="Nhập số tài khoản"
          keyboardType="number-pad"
          maxLength={25}
        />
        {!!lookupError && (
          <View style={s.lookupErrorBox}>
            <Ionicons name="alert-circle-outline" size={21} color={C.red} />
            <Text style={s.lookupErrorText}>{lookupError}</Text>
          </View>
        )}
        {verified && (
          <View style={s.verified}>
            <Ionicons name="checkmark-circle" color={C.green} size={21} />
            <View style={{ flex: 1 }}>
              <Text style={s.verifiedLabel}>Tên tài khoản tra cứu được</Text>
              <Text style={s.verifiedName}>{accountName}</Text>
            </View>
          </View>
        )}
        <TouchableOpacity
          style={[s.submit, { backgroundColor: verified ? C.dark : C.orange }]}
          onPress={verified ? onLink : onLookup}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={s.submitText}>
              {verified ? "Xác nhận liên kết" : "Tra cứu tài khoản"}
            </Text>
          )}
        </TouchableOpacity>
        <Text style={s.disclaimer}>
          Thông tin tên chủ tài khoản được tra cứu qua dịch vụ ngân hàng. Việc
          tra cứu không chứng minh bạn sở hữu tài khoản này.
        </Text>
      </>
    </>
  );
}
