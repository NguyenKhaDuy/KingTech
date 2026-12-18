import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import FormInput from "./FormInput";
import styles from "./profileStyles";

export default function PersonalInfoSection({
  name,
  setName,
  phone,
  setPhone,
  dob,
  setDob,
  gender,
  setGender,
  address,
  setAddress,
}) {
  return (
    <View style={styles.form}>
      <Text style={styles.sectionTitle}>
        <Ionicons name="person-outline" size={18} color="#FF6600" />
        {"  "}Thông tin cá nhân
      </Text>

      <FormInput
        label="Họ và tên"
        icon="person-outline"
        value={name}
        onChangeText={setName}
        placeholder="Nhập họ và tên"
        maxLength={100}
      />
      <FormInput
        label="Số điện thoại"
        icon="call-outline"
        value={phone}
        onChangeText={setPhone}
        placeholder="Nhập số điện thoại"
        keyboardType="phone-pad"
        maxLength={11}
      />
      <FormInput
        label="Ngày sinh"
        icon="calendar-outline"
        value={dob}
        onChangeText={(text) => {
          const digits = text.replace(/\D/g, "").slice(0, 8);
          setDob([digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/"));
        }}
        placeholder="dd/MM/yyyy"
        keyboardType="numeric"
        maxLength={10}
      />
      <Text style={styles.helperText}>Ví dụ: 17/06/2003</Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Giới tính</Text>
        <View style={styles.genderRow}>
          {["Nam", "Nữ"].map((item) => {
            const active = gender === item;
            return (
              <TouchableOpacity
                key={item}
                style={[styles.genderBtn, active && styles.genderActive]}
                onPress={() => setGender(item)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={item === "Nam" ? "male" : "female"}
                  size={19}
                  color={active ? "#FF6600" : "#64748B"}
                />
                <Text
                  style={[styles.genderText, active && styles.genderTextActive]}
                >
                  {item}
                </Text>
                {active && (
                  <Ionicons name="checkmark-circle" size={17} color="#FF6600" />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FormInput
        label="Địa chỉ"
        icon="location-outline"
        value={address}
        onChangeText={setAddress}
        placeholder="Nhập địa chỉ của bạn"
        maxLength={255}
        multiline
      />
    </View>
  );
}
