import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Keyboard,
  StatusBar,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import {
  apiGet,
  apiPut,
  apiDelete,
  getToken,
  getUser,
} from "../../../utils/api";

import SkillHeader from "../../../Components/Technician/TechSkillManager/SkillHeader";
import SkillStatsCard from "../../../Components/Technician/TechSkillManager/SkillStatsCard";
import TechnicianSkillList from "../../../Components/Technician/TechSkillManager/TechnicianSkillList";
import SkillActionPanel from "../../../Components/Technician/TechSkillManager/SkillActionPanel";
import SkillSelectModal from "../../../Components/Technician/TechSkillManager/SkillSelectModal";
import SkillDialog from "../../../Components/Technician/TechSkillManager/SkillDialog";
import SkillLoadingOverlay from "../../../Components/Technician/TechSkillManager/SkillLoadingOverlay";
import { styles } from "../../../Components/Technician/TechSkillManager/skillStyles";

export default function TechSkillManagerScreen({ route, navigation }) {
  const routeTechnicianId = route?.params?.technicianId;

  const [technicianId, setTechnicianId] = useState(routeTechnicianId ?? null);
  const [allSkills, setAllSkills] = useState([]);
  const [techSkills, setTechSkills] = useState([]);
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(false);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState("");
  const [tempSelected, setTempSelected] = useState(null);

  const [dialogVisible, setDialogVisible] = useState(false);
  const [dialogType, setDialogType] = useState("success");
  const [dialogTitle, setDialogTitle] = useState("");
  const [dialogMessage, setDialogMessage] = useState("");
  const [dialogConfirmText, setDialogConfirmText] = useState("Đóng");
  const [dialogCancelText, setDialogCancelText] = useState("Hủy");
  const [dialogCallback, setDialogCallback] = useState(null);

  const showDialog = useCallback(
    ({
      type = "success",
      title = "",
      message = "",
      confirmText = "Đóng",
      cancelText = "Hủy",
      onConfirm = null,
    }) => {
      setDialogType(type);
      setDialogTitle(title);
      setDialogMessage(message);
      setDialogConfirmText(confirmText);
      setDialogCancelText(cancelText);
      setDialogCallback(() => onConfirm);
      setDialogVisible(true);
    },
    [],
  );

  const closeDialog = useCallback(() => {
    setDialogVisible(false);
    setDialogCallback(null);
  }, []);

  const confirmDialog = useCallback(() => {
    const callback = dialogCallback;
    closeDialog();
    if (callback) {
      setTimeout(() => callback(), 150);
    }
  }, [dialogCallback, closeDialog]);

  const requireAuth = useCallback(async () => {
    const token = await getToken();
    if (!token) throw new Error("Không tìm thấy token đăng nhập!");
    return token;
  }, []);

  const getApiError = useCallback((error, fallback) => {
    const data = error?.response?.data;
    return (
      data?.message ||
      data?.error ||
      data?.detail ||
      (typeof data === "string" ? data : null) ||
      error?.message ||
      fallback
    );
  }, []);

  const loadAllSkills = useCallback(async () => {
    const json = await apiGet("/skill/");
    const list = Array.isArray(json?.data)
      ? json.data.map((skill) => ({
          id: skill.id_skill,
          name: skill.skill_name,
        }))
      : [];
    setAllSkills(list);
  }, []);

  const loadTechSkills = useCallback(
    async (id = technicianId) => {
      if (!id) throw new Error("Không tìm thấy ID kỹ thuật viên!");
      await requireAuth();

      const json = await apiGet(
        `/technician/profile/skill/id=${encodeURIComponent(String(id))}`,
      );

      const list = Array.isArray(json?.data)
        ? json.data.map((skill) => ({
            id: skill.id_skill,
            name: skill.skill_name,
          }))
        : [];

      setTechSkills(list);
      setSelected((current) =>
        list.some((skill) => String(skill.id) === String(current))
          ? current
          : null,
      );
    },
    [technicianId, requireAuth],
  );

  const loadData = useCallback(
    async (showError = true) => {
      setLoadingSkills(true);
      try {
        await requireAuth();
        const user = await getUser();
        const id =
          routeTechnicianId ??
          user?.id_user ??
          user?.idUser ??
          user?.id_technician ??
          user?.id;

        if (!id) throw new Error("Không tìm thấy ID kỹ thuật viên!");

        setTechnicianId(id);
        await Promise.all([loadAllSkills(), loadTechSkills(id)]);
      } catch (error) {
        console.error("Lỗi khởi tạo kỹ năng:", error);
        if (showError) {
          showDialog({
            type: "error",
            title: "Không thể tải dữ liệu",
            message: getApiError(error, "Không thể tải danh sách kỹ năng."),
            confirmText: "Đã hiểu",
          });
        }
      } finally {
        setLoadingSkills(false);
      }
    },
    [
      routeTechnicianId,
      requireAuth,
      loadAllSkills,
      loadTechSkills,
      showDialog,
      getApiError,
    ],
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const filteredSkills = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return allSkills;
    return allSkills.filter((skill) =>
      skill.name?.toLowerCase().includes(keyword),
    );
  }, [allSkills, search]);

  const selectedSkill = useMemo(
    () => allSkills.find((skill) => String(skill.id) === String(selected)),
    [allSkills, selected],
  );

  const openSkillModal = () => {
    setTempSelected(selected);
    setSearch("");
    setModalVisible(true);
  };

  const confirmSkill = () => {
    if (tempSelected === null || tempSelected === undefined) {
      showDialog({
        type: "warning",
        title: "Chưa chọn kỹ năng",
        message: "Vui lòng chọn một kỹ năng trước khi xác nhận.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    setSelected(tempSelected);
    Keyboard.dismiss();
    setModalVisible(false);
  };

  const addSkill = async () => {
    if (loading) return;

    if (selected === null || selected === undefined) {
      showDialog({
        type: "warning",
        title: "Chưa chọn kỹ năng",
        message: "Vui lòng chọn kỹ năng muốn thêm cho kỹ thuật viên.",
        confirmText: "Chọn kỹ năng",
      });
      return;
    }

    const alreadyRegistered = techSkills.some(
      (skill) => String(skill.id) === String(selected),
    );

    if (alreadyRegistered) {
      showDialog({
        type: "warning",
        title: "Kỹ năng đã tồn tại",
        message: "Kỹ thuật viên đã đăng ký kỹ năng này trước đó.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    setLoading(true);
    try {
      await requireAuth();
      const json = await apiPut("/technician/profile/skill/", {
        id_user: technicianId,
        id_skill: selected,
      });

      await loadTechSkills(technicianId);

      showDialog({
        type: "success",
        title: "Thêm kỹ năng thành công",
        message:
          json?.message ||
          `Kỹ năng "${selectedSkill?.name || "đã chọn"}" đã được thêm vào danh sách của kỹ thuật viên.`,
        confirmText: "Hoàn tất",
      });
    } catch (error) {
      console.error("Lỗi thêm kỹ năng:", error);
      showDialog({
        type: "error",
        title: "Không thể thêm kỹ năng",
        message: getApiError(error, "Vui lòng thử lại sau."),
        confirmText: "Đã hiểu",
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteSkill = () => {
    if (loading) return;

    if (selected === null || selected === undefined) {
      showDialog({
        type: "warning",
        title: "Chưa chọn kỹ năng",
        message: "Vui lòng chọn kỹ năng muốn xóa khỏi kỹ thuật viên.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    const skill = techSkills.find(
      (item) => String(item.id) === String(selected),
    );

    if (!skill) {
      showDialog({
        type: "warning",
        title: "Kỹ năng không hợp lệ",
        message: "Kỹ năng này không nằm trong danh sách đăng ký của thợ.",
        confirmText: "Đã hiểu",
      });
      return;
    }

    showDialog({
      type: "confirm",
      title: "Xóa kỹ năng này?",
      message: `Bạn đang yêu cầu xóa kỹ năng:\n\n${skill.name}\n\nKỹ năng sẽ bị gỡ khỏi danh sách đăng ký của kỹ thuật viên.`,
      confirmText: "Xóa kỹ năng",
      cancelText: "Giữ lại",
      onConfirm: () => executeDeleteSkill(skill),
    });
  };

  const executeDeleteSkill = async (skill) => {
    if (loading) return;

    setLoading(true);
    try {
      await requireAuth();
      const json = await apiDelete("/technician/profile/skill/", {
        data: { id_user: technicianId, id_skill: skill.id },
      });

      await loadTechSkills(technicianId);
      setSelected(null);

      showDialog({
        type: "success",
        title: "Đã xóa kỹ năng",
        message:
          json?.message ||
          `Kỹ năng "${skill.name}" đã được xóa khỏi danh sách của kỹ thuật viên.`,
        confirmText: "Hoàn tất",
      });
    } catch (error) {
      console.error("Lỗi xóa kỹ năng:", error);
      showDialog({
        type: "error",
        title: "Không thể xóa kỹ năng",
        message: getApiError(error, "Vui lòng thử lại sau."),
        confirmText: "Đã hiểu",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <SafeAreaView edges={["top", "left", "right"]} style={styles.safeArea}>
        <SkillHeader onBack={() => navigation.goBack()} />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
        >
          <View style={styles.intro}>
            <Text style={styles.pageEyebrow}>HỒ SƠ KỸ THUẬT VIÊN</Text>
            <Text style={styles.pageTitle}>Năng lực chuyên môn</Text>
            <Text style={styles.pageDescription}>
              Quản lý các kỹ năng mà bạn có thể cung cấp cho khách hàng.
            </Text>
          </View>

          <SkillStatsCard total={techSkills.length} />

          <TechnicianSkillList
            skills={techSkills}
            selected={selected}
            loading={loadingSkills}
            onSelect={setSelected}
          />

          <SkillActionPanel
            selectedSkill={selectedSkill}
            totalSkills={allSkills.length}
            loading={loading || loadingSkills}
            onOpenModal={openSkillModal}
            onAdd={addSkill}
            onDelete={deleteSkill}
            isRegistered={techSkills.some(
              (skill) => String(skill.id) === String(selected),
            )}
          />

          <TouchableOpacity
            style={styles.refreshButton}
            onPress={onRefresh}
            disabled={loading || loadingSkills || refreshing}
            activeOpacity={0.75}
          >
            <Ionicons name="refresh-outline" size={17} color={COLORS.primary} />
            <Text style={styles.refreshText}>Làm mới dữ liệu</Text>
          </TouchableOpacity>

          <View style={styles.bottomNote}>
            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color="#94A3B8"
            />
            <Text style={styles.bottomNoteText}>
              Thông tin kỹ năng giúp khách hàng tìm đúng kỹ thuật viên phù hợp.
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>

      <SkillSelectModal
        visible={modalVisible}
        skills={filteredSkills}
        techSkills={techSkills}
        selected={tempSelected}
        search={search}
        onSearchChange={setSearch}
        onSelect={setTempSelected}
        onClose={() => setModalVisible(false)}
        onConfirm={confirmSkill}
      />

      <SkillDialog
        visible={dialogVisible}
        type={dialogType}
        title={dialogTitle}
        message={dialogMessage}
        confirmText={dialogConfirmText}
        cancelText={dialogCancelText}
        onClose={closeDialog}
        onConfirm={confirmDialog}
      />

      <SkillLoadingOverlay
        visible={loading || loadingSkills}
        loading={loading}
      />
    </View>
  );
}

const COLORS = {
  primary: "#F97316",
};
