import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ORANGE, DARK } from "./chatConstants";

export default function ChatInput({ input, setInput, onSend, isTyping }) {
  return (
    <View style={styles.inputArea}>
      <View style={styles.inputBox}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Nhập tin nhắn của bạn..."
          placeholderTextColor="#A5A5A5"
          style={styles.textInput}
          multiline
          maxLength={2000}
          autoCorrect={false}
          spellCheck={false}
          autoCapitalize="none"
          keyboardType="default"
          returnKeyType="default"
          blurOnSubmit={false}
          editable={!isTyping}
        />

        <TouchableOpacity
          activeOpacity={0.8}
          disabled={!input.trim() || isTyping}
          style={[
            styles.sendButton,
            (!input.trim() || isTyping) && styles.sendButtonDisabled,
          ]}
          onPress={onSend}
        >
          <Ionicons name="arrow-up" size={23} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        AI KINGTECH có thể đưa ra thông tin chưa chính xác.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  inputArea: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingTop: 11,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
  },
  inputBox: {
    minHeight: 52,
    maxHeight: 115,
    flexDirection: "row",
    alignItems: "flex-end",
    backgroundColor: "#F5F5F5",
    borderRadius: 17,
    paddingLeft: 15,
    paddingRight: 6,
    paddingVertical: 5,
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    paddingTop: 10,
    paddingBottom: 9,
    fontSize: 13,
    color: DARK,
    textAlignVertical: "center",
  },
  sendButton: {
    width: 41,
    height: 41,
    borderRadius: 14,
    backgroundColor: ORANGE,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 7,
  },
  sendButtonDisabled: {
    backgroundColor: "#C9C9C9",
  },
  footer: {
    textAlign: "center",
    color: "#AAAAAA",
    fontSize: 9,
    marginTop: 9,
  },
});
