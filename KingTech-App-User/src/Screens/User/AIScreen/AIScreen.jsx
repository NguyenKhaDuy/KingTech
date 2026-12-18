import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Keyboard,
  Alert,
  ActivityIndicator,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Animated,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { jwtDecode } from "jwt-decode";

import {
  apiGet,
  apiPost,
  apiDelete,
  getToken,
  getUserId,
} from "../../../utils/api";

import AIHeader from "../../../Components/User/AI/AIHeader";
import WelcomeScreen from "../../../Components/User/AI/WelcomeScreen";
import MessageList from "../../../Components/User/AI/MessageList";
import ChatInput from "../../../Components/User/AI/ChatInput";
import ChatHistoryModal from "../../../Components/User/AI/ChatHistoryModal";

import { getTime } from "../../../Components/User/AI/chatUtils";
import {
  BACKGROUND,
  DARK,
  ORANGE,
  GRAY,
} from "../../../Components/User/AI/chatConstants";


export default function AIScreen() {

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // DELETE MODAL
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedDeleteChat, setSelectedDeleteChat] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const flatListRef = useRef(null);
  const requestRef = useRef(false);

  const deleteScale = useRef(new Animated.Value(0.85)).current;
  const deleteOpacity = useRef(new Animated.Value(0)).current;

  const activeChat = useMemo(
    () => chats.find((chat) => String(chat.id) === String(activeChatId)),
    [chats, activeChatId],
  );

  const messages = activeChat?.messages || [];

  const getAuth = useCallback(async () => {
    const [token, userId] = await Promise.all([getToken(), getUserId()]);
    if (!token) throw new Error("Không tìm thấy token đăng nhập.");
    if (!userId) throw new Error("Không tìm thấy ID người dùng.");
    return { userId };
  }, []);

  const normalizeMessage = useCallback(
    (item, index) => ({
      id: String(item.idMessage ?? `${item.createdAt || Date.now()}-${index}`),
      sender: item.sender === "AI" ? "ai" : "user",
      text: item.content || "",
      time: item.createdAt ? item.createdAt.substring(11, 16) : "",
    }),
    [],
  );

  const normalizeConversation = useCallback(
    (item) => {
      const messageList = (item.messageDTOS || []).map(normalizeMessage);

      const firstUserMessage = messageList.find(
        (message) => message.sender === "user",
      );

      return {
        id: item.idConversation,
        title:
          item.title ||
          firstUserMessage?.text?.substring(0, 35) ||
          "Cuộc trò chuyện mới",
        messages: messageList,
        createdAt: item.createdAt || "",
        updatedAt: item.updatedAt || "",
      };
    },
    [normalizeMessage],
  );

  const fetchChatHistory = useCallback(async () => {
    try {
      setLoadingHistory(true);

      const { userId } = await getAuth();
      const response = await apiGet(
        `/customer/chat/history/idUser=${encodeURIComponent(userId)}`,
      );

      const list = (response?.data || [])
        .map(normalizeConversation)
        .sort(
          (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0),
        );

      setChats(list);

      if (list.length > 0) {
        setActiveChatId((currentId) => {
          const stillExists = list.some(
            (chat) => String(chat.id) === String(currentId),
          );

          return stillExists ? currentId : list[0].id;
        });
      } else {
        setActiveChatId(null);
      }
    } catch (error) {
      console.error(
        "Lỗi lấy lịch sử chat:",
        error.response?.data || error.message,
      );

      Alert.alert(
        "Thông báo",
        error.response?.status === 401
          ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
          : "Không thể tải lịch sử trò chuyện.",
      );
    } finally {
      setLoadingHistory(false);
    }
  }, [getAuth, normalizeConversation]);

  useEffect(() => {
    fetchChatHistory();
  }, [fetchChatHistory]);

  useEffect(() => {
    if (loadingHistory || messages.length === 0) return;

    const frame = requestAnimationFrame(() => {
      flatListRef.current?.scrollToOffset({
        offset: 0,
        animated: false,
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [messages.length, isTyping, activeChatId, loadingHistory]);

  const updateChat = useCallback((chatId, callback) => {
    setChats((previous) =>
      previous.map((chat) =>
        String(chat.id) === String(chatId) ? callback(chat) : chat,
      ),
    );
  }, []);

  const sendMessage = useCallback(
    async (text = input) => {
      const content = text.trim();

      if (!content || requestRef.current) return;

      Keyboard.dismiss();
      requestRef.current = true;

      const isNewChat = !activeChatId;
      const localChatId = isNewChat ? `tmp-${Date.now()}` : activeChatId;

      if (isNewChat) {
        setActiveChatId(localChatId);
      }

      const userMessage = {
        id: `${Date.now()}-user`,
        sender: "user",
        text: content,
        time: getTime(),
      };

      const title =
        content.length > 35 ? content.substring(0, 35) + "..." : content;

      setChats((previous) => {
        const existing = previous.find(
          (chat) => String(chat.id) === String(localChatId),
        );

        if (existing) {
          return previous.map((chat) =>
            String(chat.id) === String(localChatId)
              ? {
                  ...chat,
                  messages: [...chat.messages, userMessage],
                  updatedAt: new Date().toISOString(),
                }
              : chat,
          );
        }

        return [
          {
            id: localChatId,
            title,
            messages: [userMessage],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          ...previous,
        ];
      });

      setInput("");
      setIsTyping(true);

      try {
        await getAuth();

        const payload = {
          idConversation:
            isNewChat || String(activeChatId).startsWith("tmp-")
              ? null
              : activeChatId,
          message: content,
        };

        const data = await apiPost("/chat", payload, { timeout: 90000 });

        if (!data.message) {
          throw new Error("Backend không trả về nội dung phản hồi.");
        }

        const conversationId = data.idConversation || localChatId;

        const aiMessage = {
          id: `${Date.now()}-ai`,
          sender: "ai",
          text: data.message,
          time: getTime(),
        };

        setChats((previous) => {
          const existing = previous.find(
            (chat) => String(chat.id) === String(localChatId),
          );

          if (existing) {
            return previous
              .map((chat) =>
                String(chat.id) === String(localChatId)
                  ? {
                      ...chat,
                      id: conversationId,
                      title: chat.title || title,
                      messages: [...chat.messages, aiMessage],
                      updatedAt: new Date().toISOString(),
                    }
                  : chat,
              )
              .sort(
                (a, b) =>
                  new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0),
              );
          }

          return previous;
        });

        setActiveChatId(conversationId);
      } catch (error) {
        console.error("Chat lỗi:", error.response?.data || error.message);

        const errorMessage = {
          id: `${Date.now()}-error`,
          sender: "ai",
          text:
            error.response?.status === 401
              ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
              : error.response?.status === 504 || error.code === "ECONNABORTED"
                ? "AI đang phản hồi chậm. Vui lòng thử lại sau."
                : "Xin lỗi, hiện tại tôi không thể trả lời. Vui lòng thử lại sau.",
          time: getTime(),
        };

        updateChat(localChatId, (chat) => ({
          ...chat,
          messages: [...chat.messages, errorMessage],
        }));
      } finally {
        setIsTyping(false);
        requestRef.current = false;
      }
    },
    [input, activeChatId, getAuth, updateChat],
  );

  const createNewChat = useCallback(() => {
    setActiveChatId(null);
    setInput("");
    setIsTyping(false);
    setShowHistory(false);

    Keyboard.dismiss();
  }, []);

  const selectChat = useCallback((chatId) => {
    setActiveChatId(chatId);
    setInput("");
    setShowHistory(false);

    Keyboard.dismiss();
  }, []);

  const openDeleteModal = useCallback(
    (chatId) => {
      const chat = chats.find((item) => String(item.id) === String(chatId));

      if (!chat) return;

      setSelectedDeleteChat(chat);
      setShowDeleteModal(true);

      deleteScale.setValue(0.85);
      deleteOpacity.setValue(0);

      Animated.parallel([
        Animated.spring(deleteScale, {
          toValue: 1,
          friction: 7,
          tension: 65,
          useNativeDriver: true,
        }),
        Animated.timing(deleteOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [chats, deleteScale, deleteOpacity],
  );

  const closeDeleteModal = useCallback(() => {
    if (deleting) return;

    Animated.parallel([
      Animated.timing(deleteScale, {
        toValue: 0.85,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.timing(deleteOpacity, {
        toValue: 0,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowDeleteModal(false);
      setSelectedDeleteChat(null);
    });
  }, [deleting, deleteScale, deleteOpacity]);

  const confirmDeleteChat = useCallback(async () => {
    if (!selectedDeleteChat || deleting) return;

    const chatId = selectedDeleteChat.id;

    try {
      setDeleting(true);

      const isTemporary = String(chatId).startsWith("tmp-");

      if (!isTemporary) {
        await getAuth();

        await apiDelete(`/customer/chat/idChat=${encodeURIComponent(chatId)}`, {
          timeout: 15000,
        });
      }

      const newChats = chats.filter(
        (chat) => String(chat.id) !== String(chatId),
      );

      setChats(newChats);

      if (String(activeChatId) === String(chatId)) {
        setActiveChatId(newChats.length > 0 ? newChats[0].id : null);
        setInput("");
      }

      setDeleting(false);
      setShowDeleteModal(false);
      setSelectedDeleteChat(null);
    } catch (error) {
      console.error(
        "Xóa chat thất bại:",
        error.response?.data || error.message,
      );

      setDeleting(false);

      Alert.alert(
        "Không thể xóa",
        error.response?.status === 401
          ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
          : "Đã xảy ra lỗi khi xóa cuộc trò chuyện. Vui lòng thử lại.",
      );
    }
  }, [selectedDeleteChat, deleting, getAuth, chats, activeChatId]);

  const refreshHistory = useCallback(async () => {
    await fetchChatHistory();
  }, [fetchChatHistory]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />

      <AIHeader
        historyCount={chats.length}
        onHistory={() => {
          setShowHistory(true);
          refreshHistory();
        }}
        onNewChat={createNewChat}
      />

      <View
        style={[
          styles.mainBody,
        ]}
      >
        <KeyboardAvoidingView
          style={styles.chatContainer}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={0}
        >
          {loadingHistory ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={ORANGE} />
              <Text style={styles.loadingText}>
                Đang tải lịch sử trò chuyện...
              </Text>
            </View>
          ) : messages.length === 0 ? (
            <WelcomeScreen onSuggestionPress={sendMessage} />
          ) : (
            <MessageList
              key={activeChatId}
              messages={messages}
              isTyping={isTyping}
              flatListRef={flatListRef}
            />
          )}

          <ChatInput
            input={input}
            setInput={setInput}
            onSend={() => sendMessage()}
            isTyping={isTyping}
          />
        </KeyboardAvoidingView>
      </View>

      <ChatHistoryModal
        visible={showHistory}
        chats={chats}
        activeChatId={activeChatId}
        onClose={() => setShowHistory(false)}
        onNewChat={createNewChat}
        onSelectChat={selectChat}
        onDeleteChat={openDeleteModal}
      />

      <Modal
        visible={showDeleteModal}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={closeDeleteModal}
      >
        <View style={styles.deleteOverlay}>
          <TouchableWithoutFeedback onPress={closeDeleteModal}>
            <View style={StyleSheet.absoluteFillObject} />
          </TouchableWithoutFeedback>

          <Animated.View
            style={[
              styles.deleteModal,
              {
                opacity: deleteOpacity,
                transform: [{ scale: deleteScale }],
              },
            ]}
          >
            <View style={styles.deleteIconWrapper}>
              <View style={styles.deleteIconCircle}>
                <Ionicons name="trash-outline" size={30} color="#F04438" />
              </View>
            </View>

            <Text style={styles.deleteTitle}>Xóa cuộc trò chuyện?</Text>

            <Text style={styles.deleteDescription}>
              Bạn có chắc chắn muốn xóa cuộc trò chuyện này không?
              {"\n"}
              <Text style={styles.deleteWarning}>
                Hành động này không thể hoàn tác.
              </Text>
            </Text>

            {selectedDeleteChat && (
              <View style={styles.deleteChatPreview}>
                <View style={styles.previewIcon}>
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={19}
                    color={ORANGE}
                  />
                </View>

                <View style={styles.previewContent}>
                  <Text style={styles.previewTitle} numberOfLines={1}>
                    {selectedDeleteChat.title || "Cuộc trò chuyện mới"}
                  </Text>

                  <Text style={styles.previewSubtitle}>
                    {selectedDeleteChat.messages?.length || 0} tin nhắn
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.deleteActions}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.cancelDeleteButton}
                onPress={closeDeleteModal}
                disabled={deleting}
              >
                <Text style={styles.cancelDeleteText}>Hủy bỏ</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                style={[
                  styles.confirmDeleteButton,
                  deleting && styles.disabledDeleteButton,
                ]}
                onPress={confirmDeleteChat}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={17} color="#FFFFFF" />
                    <Text style={styles.confirmDeleteText}>Xóa ngay</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  mainBody: {
    flex: 1,
    minHeight: 0,
  },

  chatContainer: {
    flex: 1,
    minHeight: 0,
    backgroundColor: BACKGROUND,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: GRAY,
  },
  
  deleteOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 26,
  },

  deleteModal: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 25,
    paddingHorizontal: 22,
    paddingTop: 27,
    paddingBottom: 22,

    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.16,
    shadowRadius: 24,
    elevation: 15,
  },

  deleteIconWrapper: {
    alignItems: "center",
    marginBottom: 18,
  },

  deleteIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#FFF0EF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#FFE0DE",
  },

  deleteTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#202124",
    textAlign: "center",
    letterSpacing: -0.4,
  },

  deleteDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: "#777E8C",
    textAlign: "center",
    marginTop: 10,
    paddingHorizontal: 5,
  },

  deleteWarning: {
    color: "#E04438",
    fontWeight: "600",
  },

  deleteChatPreview: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF8F3",
    borderWidth: 1,
    borderColor: "#FFE7D8",
    borderRadius: 14,
    padding: 13,
    marginTop: 22,
    marginBottom: 22,
  },

  previewIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#FFE9D9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 11,
  },

  previewContent: {
    flex: 1,
  },

  previewTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#30343B",
  },

  previewSubtitle: {
    fontSize: 12,
    color: "#9298A3",
    marginTop: 4,
  },

  deleteActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  cancelDeleteButton: {
    flex: 1,
    height: 49,
    borderRadius: 14,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },

  cancelDeleteText: {
    color: "#4B5563",
    fontSize: 14,
    fontWeight: "700",
  },

  confirmDeleteButton: {
    flex: 1,
    height: 49,
    borderRadius: 14,
    backgroundColor: "#E5483D",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,

    shadowColor: "#E5483D",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 4,
  },

  confirmDeleteText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  disabledDeleteButton: {
    opacity: 0.65,
  },
});
