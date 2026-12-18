import React from "react";

import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { ORANGE, LIGHT_ORANGE, DARK, GRAY } from "./chatConstants";

export default function HistoryItem({ item, active, onPress, onDelete }) {
  const lastMessage = item.messages?.[item.messages.length - 1];

  return (
    <TouchableOpacity
      style={[styles.container, active && styles.activeContainer]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name="chatbubble-ellipses-outline"
          size={20}
          color={active ? ORANGE : GRAY}
        />
      </View>

      <View style={styles.content}>
        <Text
          style={[styles.title, active && styles.activeTitle]}
          numberOfLines={1}
        >
          {item.title || "Cuộc trò chuyện mới"}
        </Text>

        <Text style={styles.description} numberOfLines={1}>
          {lastMessage?.text || "Chưa có tin nhắn"}
        </Text>

        <Text style={styles.time}>{item.updatedAt || ""}</Text>
      </View>

      <TouchableOpacity
        style={styles.deleteButton}
        onPress={(event) => {
          event.stopPropagation?.();
          onDelete?.();
        }}
        activeOpacity={0.7}
        hitSlop={{
          top: 10,
          bottom: 10,
          left: 10,
          right: 10,
        }}
      >
        <Ionicons name="trash-outline" size={18} color="#A0A0A0" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    marginBottom: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },

  activeContainer: {
    backgroundColor: LIGHT_ORANGE,
    borderColor: "#FFD4BD",
  },

  iconContainer: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },

  content: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontSize: 13,
    fontWeight: "700",
    color: DARK,
  },

  activeTitle: {
    color: ORANGE,
  },

  description: {
    fontSize: 11,
    color: GRAY,
    marginTop: 4,
  },

  time: {
    fontSize: 10,
    color: "#A0A0A0",
    marginTop: 5,
  },

  deleteButton: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 5,
  },
});
