import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const COLORS = {
  primary: "#F97316",
  primaryLight: "#FFF7ED",
  text: "#172033",
  secondary: "#64748B",
  border: "#E9EEF5",
  white: "#FFFFFF",
};

export default function Pagination({
  page = 1,
  totalPage = 1,
  onPrev,
  onNext,
  onSelect,
}) {
  if (totalPage <= 1) return null;

  const getPages = () => {
    const pages = [];

    if (totalPage <= 5) {
      for (let i = 1; i <= totalPage; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);

      if (page > 3) {
        pages.push("...");
      }

      const start = Math.max(2, page - 1);
      const end = Math.min(totalPage - 1, page + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (page < totalPage - 2) {
        pages.push("...");
      }

      pages.push(totalPage);
    }

    return [...new Set(pages)];
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.arrowButton, page <= 1 && styles.disabled]}
        onPress={onPrev}
        disabled={page <= 1}
        activeOpacity={0.7}
      >
        <Ionicons name="chevron-back" size={18} color={COLORS.text} />
      </TouchableOpacity>

      <View style={styles.pageList}>
        {getPages().map((item, index) => {
          if (item === "...") {
            return (
              <Text key={`dots-${index}`} style={styles.dots}>
                ...
              </Text>
            );
          }

          const active = page === item;

          return (
            <TouchableOpacity
              key={item}
              style={[styles.pageButton, active && styles.activePage]}
              onPress={() => onSelect?.(item)}
              activeOpacity={0.7}
            >
              <Text style={[styles.pageText, active && styles.activePageText]}>
                {item}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[styles.arrowButton, page >= totalPage && styles.disabled]}
        onPress={onNext}
        disabled={page >= totalPage}
        activeOpacity={0.7}
      >
        <Ionicons name="chevron-forward" size={18} color={COLORS.text} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    marginBottom: 15,
    gap: 7,
  },

  arrowButton: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },

  disabled: {
    opacity: 0.35,
  },

  pageList: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },

  pageButton: {
    minWidth: 33,
    height: 33,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  activePage: {
    backgroundColor: COLORS.primary,
  },

  pageText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.secondary,
  },

  activePageText: {
    color: COLORS.white,
  },

  dots: {
    fontSize: 13,
    color: COLORS.secondary,
    paddingHorizontal: 3,
  },
});
