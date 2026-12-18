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
export default function BankPicker({
  bankSearch,
  setBankSearch,
  bankListLoading,
  bankListError,
  filteredBanks,
  selectedBank,
  onChoose,
  onClose,
  onReload,
}) {
  return (
    <View style={s.pickerPanel}>
      <View style={s.pickerTitleRow}>
        <Text style={s.pickerTitle}>Chọn ngân hàng</Text>
        <TouchableOpacity
          onPress={() => {
            onClose();
          }}
        >
          <Ionicons name="close-circle" size={25} color={C.gray} />
        </TouchableOpacity>
      </View>
      <TextInput
        style={s.input}
        value={bankSearch}
        onChangeText={setBankSearch}
        placeholder="Tìm tên ngân hàng, mã ngân hàng..."
        placeholderTextColor="#9AA5B4"
        autoCorrect={false}
      />
      {bankListLoading ? (
        <ActivityIndicator color={C.orange} style={{ marginVertical: 25 }} />
      ) : !!bankListError ? (
        <View style={{ paddingVertical: 16, alignItems: "center" }}>
          <Text style={s.modalNotice}>{bankListError}</Text>
          <TouchableOpacity onPress={onReload} style={s.retry}>
            <Ionicons name="refresh" size={17} color={C.orange} />
            <Text style={s.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          style={s.bankPickerList}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
        >
          {filteredBanks.map((item) => (
            <TouchableOpacity
              key={`${item.id}-${item.bin}`}
              style={s.bankPickerRow}
              onPress={() => onChoose(item)}
            >
              <View style={s.bankSelectIcon}>
                <Ionicons name="business-outline" size={20} color={C.orange} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.bankSelectName}>{item.shortName}</Text>
                <Text style={s.bankSelectSub} numberOfLines={2}>
                  {item.name}
                </Text>
              </View>
              {selectedBank?.bin === item.bin && (
                <Ionicons name="checkmark-circle" size={20} color={C.green} />
              )}
            </TouchableOpacity>
          ))}
          {filteredBanks.length === 0 && (
            <Text style={s.emptyBank}>Không tìm thấy ngân hàng</Text>
          )}
        </ScrollView>
      )}
    </View>
  );
}
