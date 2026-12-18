import React, { useMemo, useCallback } from "react";

import {
  View,
  Text,
  Modal,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import HistoryItem from "./HistoryItem";

import {
  ORANGE,
  LIGHT_ORANGE,
  DARK,
  GRAY,
} from "./chatConstants";

const parseDate = (dateValue) => {
  if (!dateValue) return null;

  // Nếu đã là Date
  if (dateValue instanceof Date) {
    return Number.isNaN(dateValue.getTime())
      ? null
      : dateValue;
  }

  const value = String(dateValue).trim();

  if (!value) return null;

  // Định dạng backend: dd-MM-yyyy HH:mm:ss
  const vietnamDateRegex =
    /^(\d{2})-(\d{2})-(\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/;

  const match = value.match(vietnamDateRegex);

  if (match) {
    const [
      ,
      day,
      month,
      year,
      hour = "00",
      minute = "00",
      second = "00",
    ] = match;

    const date = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second)
    );

    // Kiểm tra ngày hợp lệ
    if (
      date.getFullYear() !== Number(year) ||
      date.getMonth() !== Number(month) - 1 ||
      date.getDate() !== Number(day)
    ) {
      return null;
    }

    return date;
  }

  // Hỗ trợ ISO hoặc các định dạng chuẩn khác
  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
};

const getTimestamp = (dateValue) => {
  const date = parseDate(dateValue);

  return date ? date.getTime() : 0;
};

const formatDate = (dateValue) => {
  if (!dateValue) return "";

  const date = parseDate(dateValue);

  if (!date) {
    return String(dateValue);
  }

  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);

  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const time = date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  if (isToday) {
    return `Hôm nay, ${time}`;
  }

  if (isYesterday) {
    return `Hôm qua, ${time}`;
  }

  const formattedDate = date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return `${formattedDate} • ${time}`;
};

export default function ChatHistoryModal({
  visible,
  chats = [],
  activeChatId,
  onClose,
  onNewChat,
  onSelectChat,
  onDeleteChat,
}) {

  const sortedChats = useMemo(() => {
    if (!Array.isArray(chats)) {
      return [];
    }

    return [...chats].sort((a, b) => {
      const dateA = getTimestamp(
        a.updatedAt || a.createdAt
      );

      const dateB = getTimestamp(
        b.updatedAt || b.createdAt
      );

      return dateB - dateA;
    });
  }, [chats]);

  const handleSelectChat = useCallback(
    (chatId) => {
      if (!chatId || !onSelectChat) return;

      onSelectChat(chatId);
    },
    [onSelectChat]
  );

  const handleDeleteChat = useCallback(
    (chatId) => {
      if (!chatId || !onDeleteChat) return;

      onDeleteChat(chatId);
    },
    [onDeleteChat]
  );

  const renderItem = useCallback(
    ({ item }) => {
      const isActive =
        String(item.id) === String(activeChatId);

      return (
        <HistoryItem
          item={{
            ...item,
            updatedAt: formatDate(
              item.updatedAt || item.createdAt
            ),
          }}
          active={isActive}
          onPress={() => handleSelectChat(item.id)}
          onDelete={() => handleDeleteChat(item.id)}
        />
      );
    },
    [
      activeChatId,
      handleSelectChat,
      handleDeleteChat,
    ]
  );

  const keyExtractor = useCallback(
    (item, index) => {
      return String(item.id ?? index);
    },
    []
  );

  const renderEmpty = () => (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons
          name="chatbubbles-outline"
          size={36}
          color={ORANGE}
        />
      </View>

      <Text style={styles.emptyTitle}>
        Chưa có lịch sử trò chuyện
      </Text>

      <Text style={styles.emptyDescription}>
        Các cuộc trò chuyện của bạn sẽ xuất hiện ở đây.
        Hãy bắt đầu trò chuyện với AI KINGTECH nhé!
      </Text>

      <TouchableOpacity
        style={styles.emptyButton}
        onPress={onNewChat}
        activeOpacity={0.8}
      >
        <Text style={styles.emptyButtonText}>
          Bắt đầu trò chuyện
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>

          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIcon}>
                <Ionicons
                  name="chatbubbles"
                  size={21}
                  color={ORANGE}
                />
              </View>

              <View>
                <Text style={styles.title}>
                  Lịch sử trò chuyện
                </Text>

                <Text style={styles.subtitle}>
                  {sortedChats.length} cuộc trò chuyện
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Ionicons
                name="close"
                size={23}
                color={DARK}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.newButton}
            onPress={onNewChat}
            activeOpacity={0.85}
          >
            <Ionicons
              name="add-circle-outline"
              size={21}
              color="#FFFFFF"
            />

            <Text style={styles.newText}>
              Cuộc trò chuyện mới
            </Text>
          </TouchableOpacity>

          {sortedChats.length > 0 && (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                GẦN ĐÂY
              </Text>

              <Text style={styles.sectionCount}>
                {sortedChats.length} cuộc trò chuyện
              </Text>
            </View>
          )}

          <FlatList
            data={sortedChats}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.list,
              sortedChats.length === 0 &&
                styles.emptyList,
            ]}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={7}
            removeClippedSubviews
            ListEmptyComponent={renderEmpty}
          />

          <View style={styles.bottom}>
            <View style={styles.bottomDot} />

            <Text style={styles.bottomText}>
              Lịch sử trò chuyện được lưu trên hệ thống
            </Text>
          </View>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },

  modal: {
    height: "82%",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    paddingTop: 20,
    paddingHorizontal: 18,
    paddingBottom: 12,
  },

  // HEADER

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  headerIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  title: {
    fontSize: 18,
    fontWeight: "800",
    color: DARK,
  },

  subtitle: {
    fontSize: 12,
    color: GRAY,
    marginTop: 4,
  },

  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },

  // NEW CHAT

  newButton: {
    height: 49,
    backgroundColor: ORANGE,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginBottom: 19,
    elevation: 2,
    shadowColor: ORANGE,
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  newText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  // SECTION

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: DARK,
    letterSpacing: 0.8,
  },

  sectionCount: {
    fontSize: 11,
    color: GRAY,
  },

  // LIST

  list: {
    paddingBottom: 12,
  },

  emptyList: {
    flexGrow: 1,
  },

  // EMPTY

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 25,
  },

  emptyIcon: {
    width: 78,
    height: 78,
    borderRadius: 26,
    backgroundColor: LIGHT_ORANGE,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 17,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: DARK,
    textAlign: "center",
  },

  emptyDescription: {
    fontSize: 12,
    color: GRAY,
    textAlign: "center",
    marginTop: 9,
    lineHeight: 19,
  },

  emptyButton: {
    marginTop: 20,
    paddingHorizontal: 22,
    paddingVertical: 12,
    backgroundColor: LIGHT_ORANGE,
    borderRadius: 12,
  },

  emptyButtonText: {
    color: ORANGE,
    fontSize: 13,
    fontWeight: "700",
  },

  // BOTTOM

  bottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F1F1",
  },

  bottomDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#25B96A",
    marginRight: 7,
  },

  bottomText: {
    fontSize: 10,
    color: GRAY,
  },
});