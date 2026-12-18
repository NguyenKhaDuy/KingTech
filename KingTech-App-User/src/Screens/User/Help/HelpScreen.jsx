import React, { useState, useEffect, useCallback, useRef } from "react";

import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StatusBar,
  Modal,
  Pressable,
  FlatList,
} from "react-native";

import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { Ionicons } from "@expo/vector-icons";

import { apiGet, apiPost, getUserId, getToken } from "../../../utils/api";

import { showToast } from "../../../utils/showToast";

const COLORS = {
  primary: "#FF6B00",
  primaryLight: "#FFF1E6",

  background: "#F4F6F9",
  white: "#FFFFFF",

  text: "#172033",
  subText: "#64748B",
  placeholder: "#94A3B8",

  border: "#E2E8F0",
  input: "#F8FAFC",

  green: "#16A34A",
  greenLight: "#ECFDF3",

  red: "#EF4444",
  redLight: "#FEF2F2",
};

const MAX_LENGTH = 1000;

// LẤY ID YÊU CẦU
const getRequestId = (item) =>
  String(item?.id_request ?? item?.idRequest ?? item?.id ?? "");

// LẤY TÊN DỊCH VỤ
const getServiceName = (item) =>
  item?.name_service ??
  item?.nameService ??
  item?.service?.nameService ??
  item?.service?.name_service ??
  "Yêu cầu sửa chữa";

// LẤY NGÀY ĐẶT LỊCH
const getRequestDate = (item) =>
  item?.scheduled_date ?? item?.scheduledDate ?? item?.created_at ?? "";

// XỬ LÝ THÔNG BÁO LỖI
const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;

  return (
    (typeof data === "string" ? data : data?.message || data?.error) ||
    error?.message ||
    fallback
  );
};

// KIỂM TRA PHẢN HỒI API
const isErrorResponse = (response) => {
  const status = String(
    response?.httpStatus ?? response?.status ?? "",
  ).toUpperCase();

  return (
    response?.success === false ||
    Number(status) >= 400 ||
    [
      "BAD_REQUEST",
      "UNAUTHORIZED",
      "FORBIDDEN",
      "NOT_FOUND",
      "CONFLICT",
      "INTERNAL_SERVER_ERROR",
      "FAILED",
      "ERROR",
    ].includes(status)
  );
};

export default function HelpScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  const [requestId, setRequestId] = useState("");
  const [feedback, setFeedback] = useState("");

  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  const [requestError, setRequestError] = useState("");

  const [loading, setLoading] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

  const [focused, setFocused] = useState(false);
  const [search, setSearch] = useState("");

  const submittingRef = useRef(false);

  const selectedRequest = requests.find(
    (item) => getRequestId(item) === requestId,
  );

  // LỌC DANH SÁCH YÊU CẦU
  const filteredRequests = requests.filter((item) => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return true;

    return (
      getRequestId(item).toLowerCase().includes(keyword) ||
      String(getServiceName(item)).toLowerCase().includes(keyword)
    );
  });

  // LẤY DANH SÁCH YÊU CẦU
  const fetchRequests = useCallback(async () => {
    try {
      setLoadingRequests(true);
      setRequestError("");

      const [token, userId] = await Promise.all([getToken(), getUserId()]);

      if (!token || !userId) {
        setRequests([]);
        setRequestError("Vui lòng đăng nhập lại");
        return;
      }

      const result = await apiGet(
        `/customer/request/id_customer=${encodeURIComponent(String(userId))}`,
      );

      if (isErrorResponse(result)) {
        throw new Error(result?.message || "Không thể tải danh sách yêu cầu");
      }

      // HỖ TRỢ NHIỀU CẤU TRÚC RESPONSE
      const list = Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
          ? result.data
          : Array.isArray(result?.data?.content)
            ? result.data.content
            : Array.isArray(result?.content)
              ? result.content
              : null;

      if (!list) {
        throw new Error(result?.message || "Dữ liệu yêu cầu không hợp lệ");
      }

      const validRequests = list.filter((item) => Boolean(getRequestId(item)));

      setRequests(validRequests);

      // XÓA LỰA CHỌN NẾU YÊU CẦU KHÔNG CÒN
      setRequestId((previous) =>
        validRequests.some((item) => getRequestId(item) === previous)
          ? previous
          : "",
      );
    } catch (error) {
      setRequestError(
        getErrorMessage(error, "Không thể tải danh sách yêu cầu"),
      );
    } finally {
      setLoadingRequests(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // MỞ DANH SÁCH YÊU CẦU
  const openPicker = () => {
    if (loading || loadingRequests) return;

    Keyboard.dismiss();
    setSearch("");
    setPickerVisible(true);
  };

  // CHỌN YÊU CẦU
  const handleSelectRequest = (id) => {
    setRequestId(String(id ?? ""));
    setPickerVisible(false);
    setSearch("");
    Keyboard.dismiss();
  };

  // GỬI PHẢN HỒI
  const handleSubmit = async () => {
    if (loading || submittingRef.current) return;

    const content = feedback.trim();

    if (!content) {
      showToast("error", "Vui lòng nhập nội dung góp ý");
      return;
    }

    if (content.length > MAX_LENGTH) {
      showToast("error", `Nội dung không được vượt quá ${MAX_LENGTH} ký tự`);
      return;
    }

    Keyboard.dismiss();

    submittingRef.current = true;
    setLoading(true);

    try {
      const [token, userId] = await Promise.all([getToken(), getUserId()]);

      if (!token || !userId) {
        showToast("error", "Vui lòng đăng nhập để gửi phản hồi");
        return;
      }

      const result = await apiPost("/customer/feedback/", {
        content,
        customer_id: userId,
        request_id: requestId || null,
      });

      if (isErrorResponse(result)) {
        throw new Error(result?.message || "Gửi phản hồi thất bại");
      }

      const success =
        result?.success === true ||
        String(result?.message ?? "")
          .trim()
          .toLowerCase() === "success";

      if (!success) {
        throw new Error(
          result?.message || "Không thể xác nhận kết quả gửi phản hồi",
        );
      }

      setFeedback("");
      setRequestId("");

      showToast("success", "Gửi phản hồi thành công!");
    } catch (error) {

      showToast(
        "error",
        String(getErrorMessage(error, "Gửi phản hồi thất bại!")),
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  // HIỂN THỊ YÊU CẦU TRONG MODAL
  const renderRequest = ({ item }) => {
    const id = getRequestId(item);
    const isSelected = id === requestId;
    const date = getRequestDate(item);

    return (
      <TouchableOpacity
        activeOpacity={0.75}
        style={[styles.requestItem, isSelected && styles.requestItemSelected]}
        onPress={() => handleSelectRequest(id)}
        accessibilityRole="radio"
        accessibilityState={{
          checked: isSelected,
        }}
      >
        <View
          style={[styles.requestIcon, isSelected && styles.requestIconSelected]}
        >
          <Ionicons
            name="construct-outline"
            size={22}
            color={isSelected ? COLORS.primary : COLORS.subText}
          />
        </View>

        <View style={styles.requestInfo}>
          <Text
            style={[
              styles.requestName,
              isSelected && styles.requestNameSelected,
            ]}
            numberOfLines={2}
          >
            {getServiceName(item)}
          </Text>

          <Text
            style={styles.requestCode}
            numberOfLines={1}
            ellipsizeMode="middle"
          >
            #{id}
          </Text>

          {!!date && (
            <View style={styles.requestDateRow}>
              <Ionicons
                name="calendar-outline"
                size={13}
                color={COLORS.placeholder}
              />

              <Text style={styles.requestDate} numberOfLines={1}>
                {String(date)}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.radio, isSelected && styles.radioSelected]}>
          {isSelected && (
            <Ionicons name="checkmark" size={15} color={COLORS.white} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["top", "bottom", "left", "right"]}
    >
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          disabled={loading}
          activeOpacity={0.75}
          accessibilityLabel="Quay lại"
        >
          <Ionicons name="arrow-back" size={23} color={COLORS.text} />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <Text style={styles.headerTitle}>Trợ giúp</Text>

          <Text style={styles.headerSubtitle}>
            Hỗ trợ & chăm sóc khách hàng
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="headset-outline" size={24} color={COLORS.primary} />
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          <View style={styles.intro}>
            <View style={styles.introIconOuter}>
              <View style={styles.introIcon}>
                <Ionicons
                  name="chatbubbles-outline"
                  size={35}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.introBadge}>
                <Ionicons name="heart" size={13} color={COLORS.white} />
              </View>
            </View>

            <Text style={styles.introTitle}>Góp ý & Phản hồi</Text>

            <Text style={styles.introDescription}>
              Chia sẻ trải nghiệm của bạn để KingTech không ngừng cải thiện chất
              lượng dịch vụ.
            </Text>
          </View>

          <Text style={styles.sectionLabel}>THÔNG TIN PHẢN HỒI</Text>

          <View style={styles.formCard}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIcon}>
                <Ionicons
                  name="create-outline"
                  size={23}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.cardHeaderInfo}>
                <Text style={styles.cardTitle}>Gửi ý kiến của bạn</Text>

                <Text style={styles.cardSubtitle}>
                  Chúng tôi luôn lắng nghe bạn
                </Text>
              </View>
            </View>

            <View style={styles.divider} />
            <View style={styles.labelRow}>
              <Text style={styles.label}>Yêu cầu liên quan</Text>

              <Text style={styles.optionalText}>Không bắt buộc</Text>
            </View>

            <TouchableOpacity
              style={[
                styles.selectBox,
                selectedRequest && styles.selectBoxSelected,
              ]}
              onPress={openPicker}
              activeOpacity={0.8}
              disabled={loading || loadingRequests}
            >
              <View style={styles.selectIcon}>
                {loadingRequests ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <Ionicons
                    name="document-text-outline"
                    size={21}
                    color={COLORS.primary}
                  />
                )}
              </View>

              <View style={styles.selectInfo}>
                <Text
                  style={[
                    styles.selectTitle,
                    !selectedRequest && styles.selectPlaceholder,
                  ]}
                  numberOfLines={2}
                >
                  {loadingRequests
                    ? "Đang tải yêu cầu..."
                    : selectedRequest
                      ? getServiceName(selectedRequest)
                      : "Chọn yêu cầu liên quan"}
                </Text>

                <Text
                  style={styles.selectSubtitle}
                  numberOfLines={1}
                  ellipsizeMode="middle"
                >
                  {selectedRequest
                    ? `#${requestId}`
                    : "Có thể bỏ qua nếu không liên quan"}
                </Text>
              </View>

              <Ionicons
                name="chevron-down"
                size={19}
                color={COLORS.placeholder}
              />
            </TouchableOpacity>
            {!!requestError && !loadingRequests && (
              <View style={styles.requestErrorBox}>
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color={COLORS.red}
                />

                <Text style={styles.requestErrorText}>{requestError}</Text>

                <TouchableOpacity onPress={fetchRequests} disabled={loading}>
                  <Text style={styles.retryText}>Thử lại</Text>
                </TouchableOpacity>
              </View>
            )}
            {!!requestId && (
              <TouchableOpacity
                style={styles.removeRequest}
                onPress={() => setRequestId("")}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={16}
                  color={COLORS.subText}
                />

                <Text style={styles.removeRequestText}>Bỏ yêu cầu đã chọn</Text>
              </TouchableOpacity>
            )}

            <View style={styles.feedbackLabelRow}>
              <Text style={styles.label}>
                Nội dung phản hồi
                <Text style={styles.required}> *</Text>
              </Text>
            </View>

            <View
              style={[
                styles.textAreaWrapper,
                focused && styles.textAreaFocused,
              ]}
            >
              <TextInput
                style={styles.textArea}
                placeholder={
                  "Hãy chia sẻ vấn đề bạn gặp phải hoặc những đề xuất giúp KingTech phục vụ bạn tốt hơn..."
                }
                placeholderTextColor={COLORS.placeholder}
                multiline
                textAlignVertical="top"
                value={feedback}
                onChangeText={setFeedback}
                maxLength={MAX_LENGTH}
                editable={!loading}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                selectionColor={COLORS.primary}
              />

              <View style={styles.textAreaFooter}>
                <View style={styles.editHint}>
                  <Ionicons
                    name="pencil-outline"
                    size={14}
                    color={COLORS.placeholder}
                  />

                  <Text style={styles.editHintText}>Nhập nội dung</Text>
                </View>

                <Text
                  style={[
                    styles.characterCount,
                    feedback.length >= MAX_LENGTH && styles.characterLimit,
                  ]}
                >
                  {feedback.length}/{MAX_LENGTH}
                </Text>
              </View>
            </View>
          </View>
          <View style={styles.noticeCard}>
            <View style={styles.noticeIcon}>
              <Ionicons
                name="information-circle-outline"
                size={24}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.noticeInfo}>
              <Text style={styles.noticeTitle}>Lưu ý khi gửi phản hồi</Text>

              <Text style={styles.noticeDescription}>
                Vui lòng mô tả rõ vấn đề để đội ngũ hỗ trợ có thể tiếp nhận và
                xử lý hiệu quả hơn. Không cung cấp mật khẩu hoặc mã OTP trong
                nội dung phản hồi.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <>
                <ActivityIndicator size="small" color={COLORS.white} />

                <Text style={styles.submitText}>Đang gửi phản hồi...</Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="paper-plane-outline"
                  size={21}
                  color={COLORS.white}
                />

                <Text style={styles.submitText}>Gửi phản hồi</Text>

                <Ionicons name="arrow-forward" size={19} color={COLORS.white} />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Ionicons
              name="heart-outline"
              size={15}
              color={COLORS.placeholder}
            />

            <Text style={styles.footerText}>
              Cảm ơn bạn đã đồng hành cùng KingTech
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        visible={pickerVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        navigationBarTranslucent
        onRequestClose={() => setPickerVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalRoot}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable
            style={styles.backdrop}
            onPress={() => setPickerVisible(false)}
          />

          <View
            style={[
              styles.bottomSheet,
              {
                paddingBottom: Math.max(insets.bottom, 12) + 8,
              },
            ]}
          >
            <View style={styles.handle} />
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderIcon}>
                <Ionicons
                  name="document-text-outline"
                  size={24}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.modalHeaderInfo}>
                <Text style={styles.modalTitle}>Chọn yêu cầu</Text>

                <Text style={styles.modalSubtitle}>
                  Yêu cầu liên quan đến phản hồi
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setPickerVisible(false)}
                activeOpacity={0.7}
                accessibilityLabel="Đóng"
              >
                <Ionicons name="close" size={23} color={COLORS.subText} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
              <Ionicons
                name="search-outline"
                size={21}
                color={COLORS.placeholder}
              />

              <TextInput
                style={styles.searchInput}
                placeholder="Tìm mã yêu cầu, dịch vụ..."
                placeholderTextColor={COLORS.placeholder}
                value={search}
                onChangeText={setSearch}
                autoCorrect={false}
                autoCapitalize="none"
              />

              {!!search && (
                <TouchableOpacity
                  onPress={() => setSearch("")}
                  style={styles.clearSearch}
                >
                  <Ionicons
                    name="close-circle"
                    size={19}
                    color={COLORS.placeholder}
                  />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.requestItem,
                !requestId && styles.requestItemSelected,
              ]}
              onPress={() => handleSelectRequest("")}
              activeOpacity={0.75}
            >
              <View style={styles.requestIcon}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={22}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.requestInfo}>
                <Text style={styles.requestName}>Phản hồi chung</Text>

                <Text style={styles.requestCode}>
                  Không liên quan đến yêu cầu cụ thể
                </Text>
              </View>

              <View style={[styles.radio, !requestId && styles.radioSelected]}>
                {!requestId && (
                  <Ionicons name="checkmark" size={15} color={COLORS.white} />
                )}
              </View>
            </TouchableOpacity>

            <View style={styles.listHeader}>
              <Text style={styles.listTitle}>DANH SÁCH YÊU CẦU</Text>

              <Text style={styles.listCount}>
                {filteredRequests.length} yêu cầu
              </Text>
            </View>
            <FlatList
              style={styles.requestList}
              data={filteredRequests}
              keyExtractor={getRequestId}
              renderItem={renderRequest}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.requestListContent}
              ListEmptyComponent={
                <View style={styles.emptyBox}>
                  <View style={styles.emptyIcon}>
                    <Ionicons
                      name="documents-outline"
                      size={30}
                      color={COLORS.placeholder}
                    />
                  </View>

                  <Text style={styles.emptyTitle}>
                    {search ? "Không tìm thấy yêu cầu" : "Chưa có yêu cầu nào"}
                  </Text>

                  <Text style={styles.emptyDescription}>
                    {search
                      ? "Hãy thử tìm kiếm bằng từ khóa khác."
                      : "Bạn vẫn có thể gửi phản hồi chung."}
                  </Text>
                </View>
              }
            />

            <TouchableOpacity
              style={styles.modalDoneButton}
              onPress={() => setPickerVisible(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.modalDoneText}>Hoàn tất</Text>

              <Ionicons
                name="checkmark-circle-outline"
                size={20}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ROOT
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardContainer: {
    flex: 1,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 12,
  },

  // HEADER
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 12,
    backgroundColor: COLORS.background,
    gap: 12,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },

  headerInfo: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: COLORS.text,
  },

  headerSubtitle: {
    fontSize: 12,
    color: COLORS.subText,
    marginTop: 3,
  },

  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
  },

  // INTRO
  intro: {
    alignItems: "center",
    paddingHorizontal: 12,
    marginBottom: 23,
  },

  introIconOuter: {
    width: 82,
    height: 82,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  introIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  introBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 27,
    height: 27,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  introTitle: {
    fontSize: 23,
    fontWeight: "800",
    color: COLORS.text,
    textAlign: "center",
  },

  introDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.subText,
    textAlign: "center",
    marginTop: 8,
  },

  // SECTION
  sectionLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.8,
    color: COLORS.subText,
    marginLeft: 2,
    marginBottom: 10,
  },

  // FORM CARD
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  cardHeaderInfo: {
    flex: 1,
    minWidth: 0,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.text,
  },

  cardSubtitle: {
    fontSize: 12,
    color: COLORS.subText,
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },

  // LABEL
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    marginBottom: 9,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
  },

  optionalText: {
    fontSize: 11,
    color: COLORS.placeholder,
  },

  required: {
    color: COLORS.red,
  },

  // SELECT
  selectBox: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.input,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 11,
    paddingVertical: 10,
    gap: 10,
  },

  selectBoxSelected: {
    backgroundColor: "#FFFCF9",
    borderColor: "#FED7AA",
  },

  selectIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  selectInfo: {
    flex: 1,
    minWidth: 0,
  },

  selectTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.text,
  },

  selectPlaceholder: {
    color: COLORS.subText,
    fontWeight: "600",
  },

  selectSubtitle: {
    fontSize: 10,
    color: COLORS.placeholder,
    marginTop: 5,
  },

  removeRequest: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 5,
    marginTop: 9,
    paddingVertical: 3,
  },

  removeRequestText: {
    fontSize: 11,
    color: COLORS.subText,
    fontWeight: "600",
  },

  requestErrorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },

  requestErrorText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.red,
  },

  retryText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
  },

  // TEXT AREA
  feedbackLabelRow: {
    marginTop: 20,
    marginBottom: 9,
  },

  textAreaWrapper: {
    backgroundColor: COLORS.input,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },

  textAreaFocused: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.white,
  },

  textArea: {
    minHeight: 145,
    paddingHorizontal: 13,
    paddingTop: 13,
    paddingBottom: 8,
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.text,
    textAlignVertical: "top",
  },

  textAreaFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 8,
  },

  editHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  editHintText: {
    fontSize: 11,
    color: COLORS.placeholder,
  },

  characterCount: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.placeholder,
  },

  characterLimit: {
    color: COLORS.red,
  },

  // NOTICE
  noticeCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    padding: 14,
    gap: 11,
    marginTop: 16,
    marginBottom: 18,
  },

  noticeIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  noticeInfo: {
    flex: 1,
    minWidth: 0,
  },

  noticeTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.primary,
    marginBottom: 5,
  },

  noticeDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: "#9A633B",
  },

  // SUBMIT BUTTON
  submitButton: {
    minHeight: 53,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    gap: 10,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.18,
    shadowRadius: 6,
    elevation: 3,
  },

  submitDisabled: {
    opacity: 0.65,
  },

  submitText: {
    fontSize: 15,
    fontWeight: "800",
    color: COLORS.white,
  },

  // FOOTER
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 15,
    paddingHorizontal: 6,
  },

  footerText: {
    flexShrink: 1,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.placeholder,
    textAlign: "center",
  },

  // MODAL
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },

  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(15,23,42,0.48)",
  },

  bottomSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 16,
    paddingTop: 10,
    maxHeight: "82%",
  },

  handle: {
    width: 40,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#CBD5E1",
    alignSelf: "center",
    marginBottom: 17,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    marginBottom: 17,
  },

  modalHeaderIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  modalHeaderInfo: {
    flex: 1,
    minWidth: 0,
  },

  modalTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.text,
  },

  modalSubtitle: {
    fontSize: 11,
    color: COLORS.subText,
    marginTop: 4,
  },

  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },

  // SEARCH
  searchBox: {
    minHeight: 47,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.input,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    gap: 9,
    marginBottom: 14,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
    color: COLORS.text,
    paddingVertical: 10,
  },

  clearSearch: {
    padding: 3,
  },

  // REQUEST ITEM
  requestItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 10,
    marginBottom: 9,
  },

  requestItemSelected: {
    backgroundColor: "#FFF9F3",
    borderColor: "#FDBA74",
  },

  requestIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },

  requestIconSelected: {
    backgroundColor: COLORS.primaryLight,
  },

  requestInfo: {
    flex: 1,
    minWidth: 0,
  },

  requestName: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
  },

  requestNameSelected: {
    color: COLORS.primary,
  },

  requestCode: {
    fontSize: 11,
    color: COLORS.subText,
    marginTop: 5,
  },

  requestDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },

  requestDate: {
    flex: 1,
    fontSize: 11,
    color: COLORS.placeholder,
  },

  radio: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },

  radioSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  // LIST
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 9,
    marginBottom: 11,
  },

  listTitle: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.6,
    color: COLORS.subText,
  },

  listCount: {
    fontSize: 11,
    color: COLORS.placeholder,
    fontWeight: "600",
  },

  requestList: {
    flexGrow: 0,
    flexShrink: 1,
  },

  requestListContent: {
    paddingBottom: 3,
  },

  // EMPTY
  emptyBox: {
    alignItems: "center",
    paddingHorizontal: 15,
    paddingVertical: 23,
  },

  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
    textAlign: "center",
  },

  emptyDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.subText,
    textAlign: "center",
    marginTop: 6,
  },

  // MODAL FOOTER
  modalDoneButton: {
    minHeight: 49,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 10,
  },

  modalDoneText: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.white,
  },
});
