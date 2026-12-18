import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ORANGE, LIGHT_ORANGE, DARK, GRAY } from "./chatConstants";

export default function SuggestionCard({ item, onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      style={styles.card}
      onPress={onPress}
    >
      <View style={styles.icon}>
        <Ionicons name={item.icon} size={21} color={ORANGE} />
      </View>

      <Text style={styles.text}>{item.title}</Text>

      <Ionicons name="arrow-up-outline" size={17} color={GRAY} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 59,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#EEEEEE",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  icon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: LIGHT_ORANGE,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: DARK,
    marginLeft: 12,
  },
});
