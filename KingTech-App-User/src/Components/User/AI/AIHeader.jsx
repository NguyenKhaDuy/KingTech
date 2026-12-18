import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ORANGE, DARK, GRAY } from "./chatConstants";

export default function AIHeader({ historyCount, onHistory, onNewChat }) {
  return (
    <>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatar}>
            <Image
              source={require("../../../../assets/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>

          <View style={styles.headerInfo}>
            <Text style={styles.headerTitle}>CHAT KINGTECH</Text>

            <View style={styles.onlineRow}>
              <View style={styles.onlineDot} />
              <Text style={styles.onlineText}>Trợ lý AI</Text>
            </View>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerAction} onPress={onHistory}>
            <Ionicons name="time-outline" size={22} color={DARK} />

            {historyCount > 0 && (
              <View style={styles.historyBadge}>
                <Text style={styles.historyBadgeText}>
                  {historyCount > 99 ? "99+" : historyCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.headerAction} onPress={onNewChat}>
            <Ionicons name="create-outline" size={22} color={DARK} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.divider} />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 65,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  logo: {
    width: 42,
    height: 42,
  },
  headerInfo: {
    marginLeft: 11,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: DARK,
    letterSpacing: 0.3,
  },
  onlineRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#25B96A",
    marginRight: 5,
  },
  onlineText: {
    fontSize: 11,
    color: GRAY,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  historyBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: ORANGE,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  historyBadgeText: {
    color: "#FFFFFF",
    fontSize: 9,
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#EEEEEE",
  },
});
