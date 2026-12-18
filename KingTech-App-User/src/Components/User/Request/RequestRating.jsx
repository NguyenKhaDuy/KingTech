import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { apiDelete, getToken } from "../../../utils/api";
import { showToast } from "../../../utils/showToast";

export default function RequestRating({ rating, onDeleted }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  if (!rating) return null;
  const stars = Math.max(0, Math.min(5, Number(rating.stars) || 0));
  const date = String(rating.created_at || "").replace(
    /^(\d{2})-(\d{2})-(\d{4})/,
    "$1/$2/$3",
  );
  const remove = async () => {
    if (lock.current || !rating.id_rating) return;
    lock.current = true;
    setBusy(true);
    try {
      if (!(await getToken())) throw new Error("Vui lòng đăng nhập lại");
      const res = await apiDelete(
        `/customer/rating/id=${encodeURIComponent(rating.id_rating)}`,
      );
      const body = res?.httpStatus != null ? res : (res?.data ?? res);
      const status = String(
        body?.httpStatus ?? res?.status ?? "",
      ).toUpperCase();
      if (
        body === false ||
        body?.success === false ||
        (status && !["OK", "200", "204", "NO_CONTENT"].includes(status))
      ) {
        throw new Error(body?.message || "Không thể xóa đánh giá");
      }
      setOpen(false);
      showToast("success", "Xóa đánh giá thành công");
      onDeleted?.(rating.id_rating);
    } catch (error) {
      showToast(
        "error",
        error?.response?.data?.message ||
          error.message ||
          "Xóa đánh giá thất bại",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <View style={s.card}>
      <View style={s.row}>
        <Text style={s.title}>Đánh giá kỹ thuật viên</Text>
        <Text style={s.score}>{stars}/5</Text>
      </View>
      <View style={s.stars}>
        {Array.from({ length: 5 }, (_, i) => (
          <Ionicons
            key={i}
            name={i < stars ? "star" : "star-outline"}
            size={20}
            color={i < stars ? "#F59E0B" : "#CBD5E1"}
          />
        ))}
      </View>
      <Text style={s.comment}>
        {rating.comment?.trim() || "Không có nhận xét"}
      </Text>
      {!!date && <Text style={s.date}>{date}</Text>}
      {!!rating.id_rating && (
        <TouchableOpacity
          style={s.delete}
          onPress={() => setOpen(true)}
          disabled={busy}
        >
          <Ionicons name="trash-outline" size={17} color="#DC2626" />
          <Text style={s.red}>Xóa đánh giá</Text>
        </TouchableOpacity>
      )}
      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => !busy && setOpen(false)}
      >
        <View style={s.overlay}>
          <View style={s.dialog}>
            <View style={s.icon}>
              <Ionicons name="trash-outline" size={28} color="#DC2626" />
            </View>
            <Text style={s.dialogTitle}>Xóa đánh giá?</Text>
            <Text style={s.message}>
              Đánh giá hiện tại sẽ bị xóa. Bạn có thể đánh giá lại kỹ thuật viên
              sau khi xóa.
            </Text>
            <View style={s.buttons}>
              <TouchableOpacity
                style={s.cancel}
                disabled={busy}
                onPress={() => setOpen(false)}
              >
                <Text style={s.title}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.confirm, busy && { opacity: 0.6 }]}
                disabled={busy}
                onPress={remove}
              >
                {busy ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={s.white}>Xóa đánh giá</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
const s = StyleSheet.create({
  card: {
    backgroundColor: "#FFFBEB",
    borderColor: "#FDE68A",
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 9,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  title: { fontSize: 14, fontWeight: "700", color: "#172033", flexShrink: 1 },
  score: { fontSize: 16, fontWeight: "800", color: "#D97706" },
  stars: { flexDirection: "row", gap: 4 },
  comment: { fontSize: 13, lineHeight: 21, color: "#334155" },
  date: { fontSize: 11, color: "#64748B" },
  delete: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FEF2F2",
    borderRadius: 10,
    minHeight: 40,
    marginTop: 3,
  },
  red: { color: "#DC2626", fontWeight: "700", fontSize: 13 },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15,23,42,0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  dialog: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 22,
    alignItems: "center",
    gap: 14,
  },
  icon: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
    justifyContent: "center",
  },
  dialogTitle: { fontSize: 20, fontWeight: "800", color: "#172033" },
  message: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    color: "#64748B",
  },
  buttons: { flexDirection: "row", gap: 10, width: "100%" },
  cancel: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
  },
  confirm: {
    flex: 1,
    minHeight: 46,
    borderRadius: 12,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
  },
  white: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
});
