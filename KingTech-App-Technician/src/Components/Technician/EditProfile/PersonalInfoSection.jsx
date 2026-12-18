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
      <View style={styles.sectionHeading}>
        <View style={styles.sectionIcon}>
          <Ionicons name="person-outline" size={19} color="#F97316" />
        </View>
        <View style={styles.sectionHeadingText}>
          <Text style={styles.sectionTitle}>Thông tin cá nhân</Text>
          <Text style={styles.sectionSubtitle}>Thông tin liên hệ và cá nhân</Text>
        </View>
      </View>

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
        onChangeText={setDob}
        placeholder="dd/MM/yyyy"
        keyboardType="numeric"
        maxLength={10}
      />
      <Text style={styles.helperText}>Định dạng ngày sinh: ngày/tháng/năm (ví dụ 17/06/2003)</Text>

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
                  size={18}
                  color={active ? "#FFFFFF" : "#64748B"}
                />
                <Text style={[styles.genderText, active && styles.genderTextActive]}>
                  {item}
                </Text>
                {active && <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />}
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
