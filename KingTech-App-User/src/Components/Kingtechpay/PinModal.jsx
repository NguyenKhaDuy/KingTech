import React from "react";
import { Text, TouchableOpacity, ActivityIndicator } from "react-native";

import { s } from "./walletStyles";
import WalletField from "./WalletField";

export default function PinModal({
  modal,
  pin,
  setPin,
  confirmPin,
  setConfirmPin,
  oldPin,
  setOldPin,
  busy = false,
  onSubmit,
}) {
  const isCreatePin = modal === "createPin";
  const isChangePin = modal === "changePin";

  // Không hiển thị khi đang mở modal khác
  if (!isCreatePin && !isChangePin) {
    return null;
  }

  return (
    <>
      <Text style={s.sheetHint}>
        Mã PIN gồm 6 chữ số. Không chia sẻ mã PIN với người khác.
      </Text>

      {isChangePin ? (
        <WalletField
          label="Mã PIN hiện tại"
          value={oldPin ?? ""}
          onChangeText={(value) => setOldPin(value.replace(/\D/g, ""))}
          placeholder="Nhập PIN hiện tại"
          keyboardType="number-pad"
          maxLength={6}
          secureTextEntry
        />
      ) : null}

      <WalletField
        label="Mã PIN mới"
        value={pin ?? ""}
        onChangeText={(value) => setPin(value.replace(/\D/g, ""))}
        placeholder="Nhập 6 chữ số"
        keyboardType="number-pad"
        maxLength={6}
        secureTextEntry
      />

      <WalletField
        label="Xác nhận mã PIN"
        value={confirmPin ?? ""}
        onChangeText={(value) => setConfirmPin(value.replace(/\D/g, ""))}
        placeholder="Nhập lại mã PIN"
        keyboardType="number-pad"
        maxLength={6}
        secureTextEntry
      />

      <TouchableOpacity
        style={s.submit}
        onPress={onSubmit}
        disabled={busy}
        activeOpacity={0.8}
      >
        {busy ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={s.submitText}>
            {isCreatePin ? "Tạo mã PIN" : "Cập nhật mã PIN"}
          </Text>
        )}
      </TouchableOpacity>
    </>
  );
}
