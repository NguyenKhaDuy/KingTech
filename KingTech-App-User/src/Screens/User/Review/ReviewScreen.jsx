import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { apiPost, getToken } from "../../../utils/api";
import { showToast } from "../../../utils/showToast";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  primaryBorder: "#FED7AA",

  background: "#F5F7FB",
  white: "#FFFFFF",

  heading: "#172033",
  text: "#334155",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E2E8F0",

  yellow: "#F59E0B",
  success: "#16A34A",
};

const RATING_OPTIONS = [
  {
    value: 1,
    title: "Rất không hài lòng",
    description: "Dịch vụ chưa đáp ứng mong đợi",
  },
  {
    value: 2,
    title: "Không hài lòng",
    description: "Cần cải thiện chất lượng dịch vụ",
  },
  {
    value: 3,
    title: "Bình thường",
    description: "Dịch vụ ở mức chấp nhận được",
  },
  {
    value: 4,
    title: "Hài lòng",
    description: "Trải nghiệm dịch vụ khá tốt",
  },
  {
    value: 5,
    title: "Tuyệt vời",
    description: "Tôi rất hài lòng với dịch vụ",
  },
];

export default function ReviewScreen({ route, navigation }) {
  const request = route?.params?.request;

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const selectedRating = RATING_OPTIONS.find((item) => item.value === rating);

  // Lấy thông tin yêu cầu
  const serviceName =
    request?.name_service ||
    request?.service?.nameService ||
    request?.serviceDTO?.nameService ||
    request?.name ||
    "Dịch vụ sửa chữa";

  const technician =
    request?.technicicanDTO || request?.technicianDTO || request?.technician;

  const technicianName =
    technician?.full_name ||
    technician?.fullName ||
    technician?.name ||
    "Kỹ thuật viên";

  const handleSubmit = async () => {
    if (loading) return;

    if (!rating) {
      showToast("error", "Vui lòng chọn số sao đánh giá");
      return;
    }

    if (!request) {
      showToast("error", "Không tìm thấy thông tin yêu cầu");
      return;
    }

    const customerId =
      request?.customer?.id_user ??
      request?.customer_id ??
      request?.id_customer;

    const technicianId =
      technician?.id_user ?? technician?.idUser ?? request?.technician_id;

    const requestId = request?.id_request;

    if (!customerId || !technicianId) {
      showToast("error", "Thiếu thông tin khách hàng hoặc kỹ thuật viên");
      return;
    }

    if (!requestId) {
      showToast("error", "Không tìm thấy ID yêu cầu sửa chữa");
      return;
    }

    try {
      setLoading(true);

      const token = await getToken();

      if (!token) {
        showToast("error", "Vui lòng đăng nhập lại");
        return;
      }

      const payload = {
        stars: Number(rating),
        comment: comment.trim(),
        customer_id: String(customerId),
        technician_id: String(technicianId),
        request_id: String(requestId),
      };

      const result = await apiPost("/customer/rating/", payload);

      if (
        result?.success === false ||
        (result?.message && !["Success", "success"].includes(result.message))
      ) {
        throw new Error(result?.message || "Gửi đánh giá thất bại");
      }

      showToast("success", "Đánh giá dịch vụ thành công!");

      navigation.goBack();
    } catch (error) {

      showToast(
        "error",
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          "Gửi đánh giá thất bại",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
  
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Ionicons name="arrow-back" size={21} color={COLORS.white} />
          </TouchableOpacity>

          <View style={styles.headerCopy}>
            <Text style={styles.headerEyebrow}>KINGTECH SERVICE</Text>

            <Text style={styles.headerTitle}>Đánh giá dịch vụ</Text>
          </View>

          <View style={styles.headerIcon}>
            <Ionicons name="star" size={22} color={COLORS.white} />
          </View>
        </View>

        <Text style={styles.headerSubtitle}>
          Chia sẻ trải nghiệm của bạn để KingTech ngày càng hoàn thiện hơn.
        </Text>
      </View>
      
      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.serviceCard}>
            <View style={styles.serviceIcon}>
              <Ionicons
                name="construct-outline"
                size={25}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.serviceInfo}>
              <Text style={styles.cardLabel}>DỊCH VỤ CỦA BẠN</Text>

              <Text style={styles.serviceName} numberOfLines={2}>
                {serviceName}
              </Text>

              <Text style={styles.technicianName}>
                <Ionicons
                  name="person-outline"
                  size={12}
                  color={COLORS.secondary}
                />{" "}
                {technicianName}
              </Text>
            </View>

            <Ionicons
              name="checkmark-circle"
              size={21}
              color={COLORS.success}
            />
          </View>

          <View style={styles.ratingCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="star-outline"
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.sectionHeaderText}>
                <Text style={styles.sectionTitle}>Bạn đánh giá thế nào?</Text>

                <Text style={styles.sectionSubtitle}>
                  Chọn số sao tương ứng với trải nghiệm
                </Text>
              </View>
            </View>

            <View style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity
                  key={star}
                  activeOpacity={0.7}
                  disabled={loading}
                  onPress={() => setRating(star)}
                  style={styles.starButton}
                >
                  <Ionicons
                    name={star <= rating ? "star" : "star-outline"}
                    size={38}
                    color={star <= rating ? COLORS.yellow : "#CBD5E1"}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.ratingHint}>
              {rating ? `${rating}/5 sao` : "Chạm vào ngôi sao để đánh giá"}
            </Text>

            {selectedRating && (
              <View style={styles.ratingMessage}>
                <View style={styles.ratingMessageIcon}>
                  <Ionicons
                    name="happy-outline"
                    size={23}
                    color={COLORS.primary}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.ratingMessageTitle}>
                    {selectedRating.title}
                  </Text>

                  <Text style={styles.ratingMessageText}>
                    {selectedRating.description}
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.commentCard}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIcon}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={19}
                  color={COLORS.primary}
                />
              </View>

              <View style={styles.sectionHeaderText}>
                <Text style={styles.sectionTitle}>Nhận xét của bạn</Text>

                <Text style={styles.sectionSubtitle}>
                  Chia sẻ thêm cảm nhận về dịch vụ
                </Text>
              </View>
            </View>

            <TextInput
              style={styles.commentInput}
              placeholder="Dịch vụ có tốt không? Kỹ thuật viên phục vụ thế nào?..."
              placeholderTextColor={COLORS.muted}
              multiline
              maxLength={500}
              value={comment}
              onChangeText={setComment}
              editable={!loading}
              textAlignVertical="top"
            />

            <View style={styles.commentFooter}>
              <View style={styles.commentTip}>
                <Ionicons
                  name="information-circle-outline"
                  size={15}
                  color={COLORS.muted}
                />

                <Text style={styles.commentTipText}>
                  Nhận xét giúp cải thiện chất lượng
                </Text>
              </View>

              <Text style={styles.counter}>{comment.length}/500</Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.submitButton, loading && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Ionicons name="send-outline" size={19} color={COLORS.white} />

                <Text style={styles.submitText}>Gửi đánh giá</Text>

                <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.note}>
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color={COLORS.success}
            />

            <Text style={styles.noteText}>
              Đánh giá của bạn giúp cộng đồng KingTech lựa chọn dịch vụ tốt hơn.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },

  // HEADER
  header: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 24,
  },

  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerCopy: {
    flex: 1,
    gap: 3,
  },

  headerEyebrow: {
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1.3,
    color: "rgba(255,255,255,0.8)",
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: COLORS.white,
  },

  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },

  headerSubtitle: {
    color: "rgba(255,255,255,0.9)",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 13,
  },

  // CONTENT
  content: {
    flex: 1,
    minHeight: 0,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -1,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },

  // SERVICE
  serviceCard: {
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 15,
  },

  serviceIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    alignItems: "center",
    justifyContent: "center",
  },

  serviceInfo: {
    flex: 1,
  },

  cardLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 1,
    marginBottom: 5,
  },

  serviceName: {
    color: COLORS.heading,
    fontSize: 15,
    fontWeight: "900",
  },

  technicianName: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 6,
  },

  // COMMON SECTION
  ratingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 15,
  },

  commentCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 17,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionHeaderText: {
    flex: 1,
  },

  sectionTitle: {
    color: COLORS.heading,
    fontSize: 14,
    fontWeight: "900",
  },

  sectionSubtitle: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 4,
  },

  // STARS
  starContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginTop: 24,
  },

  starButton: {
    padding: 2,
  },

  ratingHint: {
    textAlign: "center",
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 12,
  },

  ratingMessage: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
    borderRadius: 13,
    padding: 12,
    marginTop: 18,
  },

  ratingMessageIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },

  ratingMessageTitle: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: "900",
  },

  ratingMessageText: {
    color: COLORS.secondary,
    fontSize: 11,
    marginTop: 3,
  },

  // COMMENT
  commentInput: {
    minHeight: 125,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    borderRadius: 13,
    padding: 13,
    marginTop: 17,
    fontSize: 13,
    color: COLORS.heading,
    lineHeight: 20,
  },

  commentFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 11,
  },

  commentTip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flex: 1,
  },

  commentTipText: {
    color: COLORS.muted,
    fontSize: 10,
  },

  counter: {
    color: COLORS.secondary,
    fontSize: 11,
    fontWeight: "700",
  },

  // BUTTON
  submitButton: {
    height: 52,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,

    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 4,
  },

  disabledButton: {
    opacity: 0.65,
  },

  submitText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "900",
  },

  // NOTE
  note: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 17,
    paddingHorizontal: 8,
  },

  noteText: {
    color: COLORS.secondary,
    fontSize: 10,
    lineHeight: 16,
    flex: 1,
  },
});
