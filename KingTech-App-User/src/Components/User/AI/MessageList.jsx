import React, { useMemo } from "react";
import { FlatList, View, StyleSheet } from "react-native";

import MessageItem from "./MessageItem";
import TypingIndicator from "./TypingIndicator";

export default function MessageList({
  messages = [],
  isTyping,
  flatListRef,
}) {
  // Đảo ngược danh sách tin nhắn
  const reversedMessages = useMemo(
    () => [...messages].reverse(),
    [messages]
  );

  const renderMessage = ({ item }) => (
    <MessageItem item={item} />
  );

  return (
    <FlatList
      ref={flatListRef}
      style={styles.list}
      data={reversedMessages}
      inverted
      keyExtractor={(item, index) =>
        String(item.id ?? `message-${index}`)
      }
      renderItem={renderMessage}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      initialNumToRender={15}
      maxToRenderPerBatch={10}
      windowSize={10}
      removeClippedSubviews={false}
      ListHeaderComponent={
        isTyping ? (
          <View style={styles.typingContainer}>
            <TypingIndicator />
          </View>
        ) : null
      }
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 14,
    paddingTop: 20,
    paddingBottom: 18,
    flexGrow: 1,
    justifyContent: "flex-end",
  },

  typingContainer: {
    marginTop: 4,
    marginBottom: 8,
  },
});