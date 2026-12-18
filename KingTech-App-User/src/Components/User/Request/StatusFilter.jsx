import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  text: "#0F172A",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E2E8F0",
  white: "#FFFFFF",
};

export default function StatusFilter({ statuses = [], currentStatus, onChange }) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {statuses.map((status) => {
          const active = currentStatus === status.key;
          const count = Number(status.count) || 0;

          return (
            <TouchableOpacity
              key={String(status.key)}
              activeOpacity={0.75}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => onChange(status.key)}
              style={[styles.item, active && styles.itemActive]}
            >
              <View style={styles.itemTop}>
                {!!status.icon && (
                  <Ionicons
                    name={status.icon}
                    size={17}
                    color={active ? COLORS.primaryDark : COLORS.secondary}
                  />
                )}
                {count > 0 && (
                  <View style={[styles.badge, active && styles.badgeActive]}>
                    <Text style={[styles.badgeText, active && styles.badgeTextActive]}>
                      {count > 99 ? "99+" : count}
                    </Text>
                  </View>
                )}
              </View>
              <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                style={[styles.label, active && styles.labelActive]}
              >
                {status.label}
              </Text>
              
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    flexShrink: 0,
  },
  scroll: { flexGrow: 0, flexShrink: 0 },
  scrollContent: {
    alignItems: "center",
    paddingHorizontal: 2,
    gap: 8,
  },
  item: {
    minWidth: 76,
    flexShrink: 0,
    minHeight: 66,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 13,
    gap: 6,
    borderRadius: 12,
  },
  itemActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: "#FDBA74",
  },
  itemTop: {
    minHeight: 21,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  label: {
    maxWidth: "100%",
    color: COLORS.secondary,
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  labelActive: {
    color: COLORS.primaryDark,
    fontWeight: "800",
  },
  badge: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E2E8F0",
  },
  badgeActive: {
    backgroundColor: COLORS.primary,
  },
  badgeText: {
    color: COLORS.secondary,
    fontSize: 10,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  badgeTextActive: {
    color: COLORS.white,
  },
  activeIndicator: {
    position: "absolute",
    bottom: 0,
    left: "22%",
    right: "22%",
    height: 3,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
    backgroundColor: COLORS.primary,
  },
});
