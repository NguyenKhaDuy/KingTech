import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./technicianStyles";

export default function TechnicianBookingButton({ item, navigation }) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={styles.bookButton}
      onPress={() => {
        navigation.navigate("Booking", {
          technicianId: item.id,
          id_technician: item.id,
          idTechnician: item.id,
        });
      }}
    >
      <Ionicons name="calendar-outline" size={17} color="#fff" />

      <Text style={styles.bookText}>Đặt lịch với thợ này</Text>

      <Ionicons name="arrow-forward" size={17} color="#fff" />
    </TouchableOpacity>
  );
}
