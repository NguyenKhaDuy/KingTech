import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import AppIcon from "./AppIcon";
import { COLORS } from "./bookingConstants";
export default function AddressSection({
  address,
  onAddressChange,
  onSearch,
  searchLoading,
  onGetLocation,
  locationLoading,
  latitude,
  longitude,
}) {
  return (
    <View style={s.section}>
      <Text style={s.label}>
        Địa chỉ thực hiện <Text style={s.required}>*</Text>
      </Text>
      <View style={s.inputWrap}>
        <AppIcon name="location-outline" color={COLORS.primary} />
        <TextInput
          style={s.input}
          placeholder="Số nhà, tên đường, phường/xã..."
          placeholderTextColor={COLORS.placeholder}
          value={address}
          onChangeText={onAddressChange}
          multiline
        />
      </View>
      <View style={s.actions}>
        <TouchableOpacity
          style={[s.search, searchLoading && s.disabled]}
          onPress={onSearch}
          disabled={searchLoading}
        >
          {searchLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <AppIcon name="search-outline" color="#fff" />
          )}
          <Text style={s.searchText}>
            {searchLoading ? "Đang tìm..." : "Tìm địa chỉ"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.gps, locationLoading && s.disabled]}
          onPress={onGetLocation}
          disabled={locationLoading}
        >
          {locationLoading ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : (
            <AppIcon name="navigate-outline" />
          )}
          <Text style={s.gpsText}>
            {locationLoading ? "Đang lấy GPS" : "Vị trí hiện tại"}
          </Text>
        </TouchableOpacity>
      </View>
      {latitude !== null && longitude !== null && (
        <View style={s.coordinates}>
          <AppIcon name="checkmark-circle" color={COLORS.success} size={19} />
          <View style={{ flex: 1 }}>
            <Text style={s.coordTitle}>Đã xác định tọa độ</Text>
            <Text style={s.coordText}>
              {Number(latitude).toFixed(6)} · {Number(longitude).toFixed(6)}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}
const s = StyleSheet.create({
  section: { marginBottom: 21 },
  label: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.text,
    marginBottom: 9,
  },
  required: { color: COLORS.danger },
  inputWrap: {
    minHeight: 86,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    backgroundColor: "#fff",
    padding: 14,
  },
  input: {
    flex: 1,
    minHeight: 58,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 21,
    textAlignVertical: "top",
    padding: 0,
  },
  actions: { flexDirection: "row", gap: 9, marginTop: 10 },
  search: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  searchText: { fontSize: 13, fontWeight: "800", color: "#fff" },
  gps: {
    flex: 1,
    minHeight: 46,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 7,
  },
  gpsText: { fontSize: 12, fontWeight: "800", color: COLORS.primaryDark },
  disabled: { opacity: 0.6 },
  coordinates: {
    marginTop: 10,
    padding: 12,
    borderRadius: 13,
    backgroundColor: COLORS.successLight,
    borderWidth: 1,
    borderColor: COLORS.successBorder,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  coordTitle: { fontSize: 12, fontWeight: "800", color: "#166534" },
  coordText: { fontSize: 11, color: "#166534", marginTop: 3 },
});
