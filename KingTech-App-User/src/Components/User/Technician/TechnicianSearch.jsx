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

export default function TechnicianSearch({
  search,
  setSearch,
  setSelectedService,
}) {
  return (
    <View style={styles.searchBox}>
      <Ionicons name="search-outline" size={20} color="#8C929D" />

      <TextInput
        placeholder="Tìm tên kỹ thuật viên..."
        placeholderTextColor="#A1A6AE"
        value={search}
        onChangeText={(value) => {
          setSearch(value);
          if (value.trim()) setSelectedService("Tất cả");
        }}
        style={styles.input}
        returnKeyType="search"
      />

      {search.length > 0 && (
        <TouchableOpacity activeOpacity={0.7} onPress={() => setSearch("")}>
          <Ionicons name="close-circle" size={19} color="#A1A6AE" />
        </TouchableOpacity>
      )}
    </View>
  );
}
