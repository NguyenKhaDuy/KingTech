import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";

import { apiGet, getUser, getToken } from "../../../utils/api";

import JobCard from "../../../Components/Technician/JobList/JobCard/JobCard";
import Pagination from "../../../Components/Technician/JobList/Pagination/Pagination";

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF7ED",
  background: "#F5F7FB",
  white: "#FFFFFF",
  text: "#172033",
  secondary: "#64748B",
  muted: "#94A3B8",
  border: "#E9EEF5",
};

const normalizeStatus = (value) => {
  if (value === null || value === undefined) return -1;

  const numeric = Number(value);

  if ([6, 7, 8, 14].includes(numeric)) return numeric;

  const status = String(value).trim().toUpperCase();

  const map = {
    RECEIVED: 6,
    RECEIVING: 7,
    COMPLETED: 8,
    CANCEL: 14,
    CANCELLED: 14,
    CANCELED: 14,
  };

  return map[status] ?? -1;
};

const sortJobs = (jobs) => {
  const priorityJobs = [];
  const otherJobs = [];

  jobs.forEach((item) => {
    const status = normalizeStatus(item.status);
    if (status === 6 || status === 7) {
      priorityJobs.push(item);
    } else {
      otherJobs.push(item);
    }
  });

  return [...priorityJobs, ...otherJobs];
};

export default function JobListScreen() {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const tabBarHeight = useBottomTabBarHeight();

  const fetchJobs = useCallback(async (pageNo = 1, isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const [token, user] = await Promise.all([getToken(), getUser()]);

      const technicianId = user?.id_user ?? user?.idUser ?? user?.id;

      if (!token || !technicianId) {
        setData([]);
        setPage(1);
        setTotalPage(1);
        return;
      }

      const json = await apiGet(
        `/technician/request/id_tech=${encodeURIComponent(
          technicianId,
        )}?pageNo=${pageNo}`,
      );

      if (Array.isArray(json?.data)) {
        const mapped = json.data.map((item) => {
          const statusValue = item.status_code ?? item.id_status;

          return {
            id: String(item.id_request),
            name: item.customer?.full_name || "Khách hàng",
            service: item.name_service || "Chưa xác định",

            status: statusValue,
            currentStatus: normalizeStatus(statusValue),

            raw: item,

            scheduledDate:
              item.scheduled_date ?? item.scheduledDate ?? item.schedule_date,

            scheduledTime:
              item.scheduled_time ?? item.scheduledTime ?? item.schedule_time,

            invoice: item.invoices
              ? {
                  id_invoices: item.invoices.id_invoices,
                }
              : null,
          };
        });

        setData(sortJobs(mapped));
        setPage(json.current_page || pageNo);
        setTotalPage(json.total_page || 1);
      } else {
        setData([]);
        setTotalPage(1);
      }
    } catch (error) {
      console.log("FETCH JOBS ERROR:", error?.response?.data ?? error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchJobs(page);
    }, [page, fetchJobs]),
  );

  const handleRefresh = () => {
    fetchJobs(page, true);
  };

  const handlePageChange = (nextPage) => {
    if (nextPage !== page) {
      setPage(nextPage);
    }
  };

  const countByStatus = {
    receiving: data.filter((item) => item.currentStatus === 7).length,
    received: data.filter((item) => item.currentStatus === 6).length,
    completed: data.filter((item) => item.currentStatus === 8).length,
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Công việc</Text>
            <Text style={styles.headerSubtitle}>
              Quản lý và theo dõi công việc của bạn
            </Text>
          </View>

          <TouchableOpacity
            style={styles.refreshButton}
            onPress={handleRefresh}
            activeOpacity={0.7}
          >
            <Ionicons name="refresh-outline" size={21} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryMain}>
            <View style={styles.summaryIcon}>
              <Ionicons
                name="briefcase-outline"
                size={23}
                color={COLORS.primary}
              />
            </View>

            <View>
              <Text style={styles.summaryLabel}>Công việc trang hiện tại</Text>
              <Text style={styles.summaryNumber}>
                {data.length} <Text style={styles.summaryUnit}>công việc</Text>
              </Text>
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryStats}>
            <View style={styles.statItem}>
              <View style={[styles.statDot, { backgroundColor: "#2563EB" }]} />
              <Text style={styles.statNumber}>{countByStatus.received}</Text>
              <Text style={styles.statLabel}>Đã nhận</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statDot, { backgroundColor: "#F59E0B" }]} />
              <Text style={styles.statNumber}>{countByStatus.receiving}</Text>
              <Text style={styles.statLabel}>Đang làm</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statDot, { backgroundColor: "#16A34A" }]} />
              <Text style={styles.statNumber}>{countByStatus.completed}</Text>
              <Text style={styles.statLabel}>Hoàn thành</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Danh sách công việc</Text>
            <Text style={styles.sectionSubtitle}>
              Ưu tiên công việc đang thực hiện và gần nhất
            </Text>
          </View>

          <View style={styles.pageBadge}>
            <Text style={styles.pageBadgeText}>
              {page}/{totalPage}
            </Text>
          </View>
        </View>

        {loading && !refreshing ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Đang tải công việc...</Text>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: tabBarHeight + 35 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[COLORS.primary]}
                tintColor={COLORS.primary}
              />
            }
          >
            {data.length > 0 ? (
              <>
                {data.map((item) => (
                  <JobCard key={item.id} item={item} />
                ))}

                <Pagination
                  page={page}
                  totalPage={totalPage}
                  onPrev={() => handlePageChange(page - 1)}
                  onNext={() => handlePageChange(page + 1)}
                  onSelect={handlePageChange}
                />
              </>
            ) : (
              <View style={styles.emptyBox}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="briefcase-outline"
                    size={38}
                    color={COLORS.muted}
                  />
                </View>

                <Text style={styles.emptyTitle}>Chưa có công việc</Text>

                <Text style={styles.emptyDescription}>
                  Những công việc được giao sẽ xuất hiện tại đây. Hãy quay lại
                  sau nhé!
                </Text>

                <TouchableOpacity
                  style={styles.emptyButton}
                  onPress={handleRefresh}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={17}
                    color={COLORS.white}
                  />
                  <Text style={styles.emptyButtonText}>Tải lại</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    backgroundColor: COLORS.background,
  },

  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.text,
  },

  headerSubtitle: {
    marginTop: 5,
    fontSize: 12,
    color: COLORS.secondary,
  },

  refreshButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  summaryCard: {
    marginTop: 19,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.035,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  summaryMain: {
    flexDirection: "row",
    alignItems: "center",
  },

  summaryIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  summaryLabel: {
    fontSize: 12,
    color: COLORS.secondary,
  },

  summaryNumber: {
    fontSize: 21,
    fontWeight: "800",
    color: COLORS.text,
    marginTop: 3,
  },

  summaryUnit: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.secondary,
  },

  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 15,
  },

  summaryStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  statDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
  },

  statNumber: {
    fontSize: 12,
    fontWeight: "800",
    color: COLORS.text,
  },

  statLabel: {
    fontSize: 10,
    color: COLORS.secondary,
  },

  content: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 18,
    paddingTop: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontSize: 11,
    color: COLORS.secondary,
    marginTop: 4,
  },

  pageBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },

  pageBadgeText: {
    color: COLORS.primaryDark,
    fontSize: 12,
    fontWeight: "800",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
  },

  loadingBox: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.secondary,
    fontSize: 13,
  },

  emptyBox: {
    flex: 1,
    minHeight: 350,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 25,
  },

  emptyIcon: {
    width: 85,
    height: 85,
    borderRadius: 28,
    backgroundColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 18,
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.text,
  },

  emptyDescription: {
    fontSize: 13,
    color: COLORS.secondary,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 8,
  },

  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 20,
    gap: 7,
  },

  emptyButtonText: {
    color: COLORS.white,
    fontWeight: "700",
    fontSize: 13,
  },
});
