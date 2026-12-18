import React from "react";
import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import FormInput from "./FormInput";
import styles from "./profileStyles";

export default function TechnicianInfoSection({
  workingArea,
  setWorkingArea,
  experienceYear,
  setExperienceYear,
}) {
  return (
    <View style={styles.technicianSection}>
      <View style={styles.technicianHeader}>
        <View style={styles.technicianIcon}>
          <Ionicons name="construct-outline" size={20} color="#FF6600" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.technicianTitle}>Thông tin nghề nghiệp</Text>
          <Text style={styles.technicianSubtitle}>
            Dành riêng cho kỹ thuật viên
          </Text>
        </View>
      </View>

      <FormInput
        label="Khu vực làm việc"
        icon="map-outline"
        value={workingArea}
        onChangeText={setWorkingArea}
        placeholder="Ví dụ: Cà Mau, Bạc Liêu"
        maxLength={255}
      />
      <FormInput
        label="Số năm kinh nghiệm"
        icon="briefcase-outline"
        value={experienceYear}
        onChangeText={(value) =>
          setExperienceYear(value.replace(/[^0-9]/g, ""))
        }
        placeholder="Nhập số năm kinh nghiệm"
        keyboardType="numeric"
        maxLength={2}
      />
      <Text style={styles.helperText}>Nhập 0 nếu bạn chưa có kinh nghiệm.</Text>
    </View>
  );
}
