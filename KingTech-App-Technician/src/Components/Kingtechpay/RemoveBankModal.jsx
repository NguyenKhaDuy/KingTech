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
export default function RemoveBankModal({ removeTarget, busy, onRemove }) {
  return (
    <>
      <>
        <Text style={s.sheetHint}>
          Bạn có chắc muốn hủy liên kết tài khoản{" "}
          {removeTarget?.accountNumber || ""}?
        </Text>
        <TouchableOpacity
          style={[s.submit, { backgroundColor: C.red }]}
          onPress={onRemove}
          disabled={busy}
        >
          {busy ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={s.submitText}>Hủy liên kết</Text>
          )}
        </TouchableOpacity>
      </>
    </>
  );
}
