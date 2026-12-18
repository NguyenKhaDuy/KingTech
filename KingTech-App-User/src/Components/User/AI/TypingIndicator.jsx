import React from "react";
import { View, StyleSheet } from "react-native";
import AIAvatar from "./AIAvatar";
import { ORANGE } from "./chatConstants";

export default function TypingIndicator() {
  return (
    <View style={styles.row}>
      <AIAvatar size={34} />

      <View style={styles.bubble}>
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  bubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderRadius: 16,
    marginLeft: 9,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: ORANGE,
  },
});
