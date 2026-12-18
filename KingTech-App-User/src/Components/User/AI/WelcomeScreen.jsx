import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
} from "react-native";

import SuggestionCard from "./SuggestionCard";
import { suggestions } from "./chatConstants";
import { ORANGE, DARK, GRAY } from "./chatConstants";

export default function WelcomeScreen({ onSuggestionPress }) {
  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <View style={styles.logo}>
          <View style={styles.logoInner}>
            <Image
              source={require("../../../../assets/logo.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
        </View>

        <Text style={styles.title}>Xin chào! Tôi là AI KINGTECH</Text>

        <Text style={styles.description}>
          Trợ lý thông minh luôn sẵn sàng hỗ trợ bạn tìm thợ, đặt lịch sửa chữa
          và tư vấn thiết bị gia dụng.
        </Text>

        <View style={styles.quickTitleRow}>
          <Text style={styles.quickTitle}>Bạn cần hỗ trợ điều gì?</Text>
        </View>

        <View style={styles.suggestionList}>
          {suggestions.map((item, index) => (
            <SuggestionCard
              key={index}
              item={item}
              onPress={() => onSuggestionPress(item.message)}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 18,
    paddingVertical: 16,
  },
  container: {
    alignItems: "center",
    width: "100%",
  },
  logo: {
    width: 92,
    height: 92,
    borderRadius: 30,
    backgroundColor: "#FFE4D5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 17,
  },
  logoInner: {
    width: 70,
    height: 70,
    borderRadius: 23,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
    shadowColor: ORANGE,
    shadowOpacity: 0.2,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
    overflow: "hidden",
  },
  logoImage: {
    width: 70,
    height: 70,
  },
  title: {
    fontSize: 19,
    fontWeight: "800",
    color: DARK,
    textAlign: "center",
  },
  description: {
    fontSize: 12,
    lineHeight: 19,
    color: GRAY,
    textAlign: "center",
    marginTop: 9,
    marginBottom: 23,
    paddingHorizontal: 5,
  },
  quickTitleRow: {
    width: "100%",
    marginBottom: 11,
  },
  quickTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: DARK,
  },
  suggestionList: {
    width: "100%",
    gap: 9,
  },
});
