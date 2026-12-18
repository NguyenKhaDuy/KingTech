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

export default function TechnicianFilter({ items, selected, setSelected }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      nestedScrollEnabled
      contentContainerStyle={styles.filterContent}
    >
      {items.map((item, index) => {
        const active = selected === item;

        return (
          <TouchableOpacity
            key={`${item}-${index}`}
            activeOpacity={0.8}
            onPress={() => setSelected(item)}
            style={[styles.filterChip, active && styles.filterChipActive]}
          >
            {item === "Tất cả" && (
              <Ionicons
                name="apps-outline"
                size={14}
                color={active ? "#EA580C" : "#64748B"}
              />
            )}

            <Text
              style={[styles.filterText, active && styles.filterTextActive]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}
