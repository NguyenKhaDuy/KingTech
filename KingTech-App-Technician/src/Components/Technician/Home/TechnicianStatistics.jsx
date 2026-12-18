import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { apiGet, apiPost, getToken, getUser } from "../../../utils/api";
import { Ionicons } from "@expo/vector-icons";

const PRIMARY = "#FF6B00";

const initialStatistic = {
  month: new Date().getMonth() + 1,
  requestIncompleted: 0,
  requestReceiving: 0,
  requestCompleted: 0,
  requestReceived: 0,
  invoiceUnpaid: 0,
  invoicePaid: 0,
};

const initialRevenue = {
  month: new Date().getMonth() + 1,
  totalRevenue: 0,
};

const initialMonthlyRequest = {
  month: 0,
  receiving: 0,
  received: 0,
  completed: 0,
  incompleted: 0,
};

const getResponseData = (response) => {
  if (response?.data && typeof response.data === "object") {
    return response.data;
  }
  return response ?? {};
};

const getJwtPayload = (token) => {
  try {
    const rawToken = String(token || "").replace(/^Bearer\s+/i, "");
    const payload = rawToken.split(".")[1];
    if (!payload) return null;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = global.atob
      ? global.atob(normalized)
      : require("base-64").decode(normalized);

    return JSON.parse(decoded);
  } catch (error) {
    return null;
  }
};

const formatNumber = (value) => Number(value || 0).toLocaleString("vi-VN");

const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("vi-VN")} đ`;

const getMonthName = (month) => `Tháng ${month}`;

function StatCard({ title, value, icon, color, background, isMoney = false }) {
  return (
    <View style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: background }]}>
        <Ionicons name={icon} size={21} color={color} />
      </View>

      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {isMoney ? formatMoney(value) : formatNumber(value)}
      </Text>

      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );
}

function MonthlyRequestItem({ item }) {
  const total =
    Number(item.received || 0) +
    Number(item.receiving || 0) +
    Number(item.completed || 0) +
    Number(item.incompleted || 0);

  return (
    <View style={styles.monthCard}>
      <View style={styles.monthHeader}>
        <Text style={styles.monthTitle}>{getMonthName(item.month)}</Text>
        <Text style={styles.monthTotal}>{formatNumber(total)} đơn</Text>
      </View>

      <View style={styles.statusGrid}>
        <View style={styles.statusItem}>
          <View style={[styles.statusDot, { backgroundColor: "#F59E0B" }]} />
          <Text style={styles.statusLabel}>Đang nhận</Text>
          <Text style={styles.statusValue}>{formatNumber(item.receiving)}</Text>
        </View>

        <View style={styles.statusItem}>
          <View style={[styles.statusDot, { backgroundColor: "#3B82F6" }]} />
          <Text style={styles.statusLabel}>Đã tiếp nhận</Text>
          <Text style={styles.statusValue}>{formatNumber(item.received)}</Text>
        </View>

        <View style={styles.statusItem}>
          <View style={[styles.statusDot, { backgroundColor: "#16A34A" }]} />
          <Text style={styles.statusLabel}>Hoàn thành</Text>
          <Text style={styles.statusValue}>{formatNumber(item.completed)}</Text>
        </View>

        <View style={styles.statusItem}>
          <View style={[styles.statusDot, { backgroundColor: "#EF4444" }]} />
          <Text style={styles.statusLabel}>Chưa hoàn thành</Text>
          <Text style={styles.statusValue}>
            {formatNumber(item.incompleted)}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function TechnicianStatistics() {
  const currentYear = new Date().getFullYear();

  const [statistic, setStatistic] = useState(initialStatistic);
  const [revenue, setRevenue] = useState(initialRevenue);
  const [revenueMonths, setRevenueMonths] = useState([]);
  const [requestMonths, setRequestMonths] = useState([]);
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const yearOptions = useMemo(
    () => Array.from({ length: 5 }, (_, index) => currentYear - index),
    [currentYear],
  );

  const getAuthInfo = useCallback(async () => {
    const token = await getToken();
    if (!token)
      throw new Error("Không tìm thấy token. Vui lòng đăng nhập lại.");

    const user = await getUser();
    const payload = getJwtPayload(token);
    const technicianId =
      user?.id_user ??
      user?.idUser ??
      user?.id_technician ??
      user?.idTechnician ??
      user?.id ??
      payload?.id ??
      payload?.id_user ??
      payload?.idUser ??
      payload?.id_technician ??
      payload?.idTechnician;

    if (
      technicianId === null ||
      technicianId === undefined ||
      technicianId === ""
    ) {
      throw new Error(
        "Không lấy được mã kỹ thuật viên từ tài khoản đăng nhập.",
      );
    }
    return { technicianId };
  }, []);

  const fetchStatistics = useCallback(
    async (year = selectedYear, isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        setError("");

        const { technicianId } = await getAuthInfo();

        // Hai API tổng quan giống TechnicianDashboard trên web.
        const [statisticData, revenueData] = await Promise.all([
          apiGet(
            `/technician/statistic/request/idTechnician=${encodeURIComponent(String(technicianId))}`,
          ),
          apiGet(
            `/technician/statistic/revenue/idTechnician=${encodeURIComponent(String(technicianId))}`,
          ),
        ]);

        setStatistic({
          ...initialStatistic,
          ...getResponseData(statisticData),
        });

        setRevenue({
          ...initialRevenue,
          ...getResponseData(revenueData),
        });

        // API thống kê theo năm giống web. Ứng dụng hiển thị dạng danh sách,
        // không sử dụng biểu đồ.
        const [revenueYearResponse, requestYearResponse] = await Promise.all([
          apiPost("/technician/statistic/revenue/", {
            year,
            idTechnician: technicianId,
          }),
          apiPost("/technician/statistic/request/", {
            year,
            idTechnician: technicianId,
          }),
        ]);
        const revenueYearData = getResponseData(revenueYearResponse);
        const requestYearData = getResponseData(requestYearResponse);

        const revenueDTOs = Array.isArray(revenueYearData?.revenueDTOS)
          ? revenueYearData.revenueDTOS
          : [];

        const requestDTOs = Array.isArray(
          requestYearData?.statisticTechnicianDTOS,
        )
          ? requestYearData.statisticTechnicianDTOS
          : [];

        setRevenueMonths(
          Array.from({ length: 12 }, (_, index) => {
            const month = index + 1;
            const found = revenueDTOs.find(
              (item) => Number(item?.month) === month,
            );

            return {
              month,
              totalRevenue: Number(found?.totalRevenue || 0),
            };
          }),
        );

        setRequestMonths(
          Array.from({ length: 12 }, (_, index) => {
            const month = index + 1;
            const found = requestDTOs.find(
              (item) => Number(item?.month) === month,
            );

            return {
              month,
              receiving: Number(found?.requestReceiving || 0),
              received: Number(found?.requestReceived || 0),
              completed: Number(found?.requestCompleted || 0),
              incompleted: Number(found?.requestIncompleted || 0),
            };
          }),
        );
      } catch (err) {
        console.error("TechnicianStatistics fetch error:", err);
        setError(err?.message || "Đã xảy ra lỗi khi tải thống kê.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getAuthInfo, selectedYear],
  );

  useFocusEffect(
    useCallback(() => {
      fetchStatistics(selectedYear, false);
    }, [fetchStatistics, selectedYear]),
  );

  const handleRefresh = () => fetchStatistics(selectedYear, true);

  const handleChangeYear = (year) => {
    if (year === selectedYear) return;
    setSelectedYear(year);
  };

  const totalYearRevenue = useMemo(
    () =>
      revenueMonths.reduce(
        (total, item) => total + Number(item.totalRevenue || 0),
        0,
      ),
    [revenueMonths],
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={PRIMARY} />
        <Text style={styles.loadingText}>Đang tải thống kê...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons name="stats-chart" size={25} color="#FFFFFF" />
        </View>

        <View style={styles.headerTextWrap}>
          <Text style={styles.heading}>Thống kê kỹ thuật viên</Text>
          <Text style={styles.subtitle}>
            Tổng quan hoạt động tháng {statistic.month}/{selectedYear}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={handleRefresh}
          disabled={refreshing}
          activeOpacity={0.75}
        >
          {refreshing ? (
            <ActivityIndicator size="small" color={PRIMARY} />
          ) : (
            <Ionicons name="refresh" size={20} color={PRIMARY} />
          )}
        </TouchableOpacity>
      </View>

      {!!error && (
        <View style={styles.errorBox}>
          <Ionicons name="alert-circle-outline" size={20} color="#DC2626" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={handleRefresh}>
            <Text style={styles.retryText}>Thử lại</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.sectionTitle}>Tình hình công việc</Text>

      <View style={styles.grid}>
        <StatCard
          title="Đơn đang nhận"
          value={statistic.requestReceiving}
          icon="time-outline"
          color="#2563EB"
          background="#EAF2FF"
        />
        <StatCard
          title="Đơn đã tiếp nhận"
          value={statistic.requestReceived}
          icon="briefcase-outline"
          color="#D97706"
          background="#FFF4DF"
        />
        <StatCard
          title="Đơn chưa hoàn thành"
          value={statistic.requestIncompleted}
          icon="alert-circle-outline"
          color="#DC4444"
          background="#FDECEC"
        />
        <StatCard
          title="Đơn đã hoàn thành"
          value={statistic.requestCompleted}
          icon="checkmark-circle-outline"
          color="#16A36A"
          background="#E7F8EF"
        />
        <StatCard
          title="Hóa đơn chưa thanh toán"
          value={statistic.invoiceUnpaid}
          icon="wallet-outline"
          color="#CA8A04"
          background="#FEF9C3"
        />
        <StatCard
          title="Hóa đơn đã thanh toán"
          value={statistic.invoicePaid}
          icon="receipt-outline"
          color="#059669"
          background="#D1FAE5"
        />
      </View>

      <Text style={styles.sectionTitle}>Doanh thu tháng</Text>

      <View style={styles.revenueCard}>
        <View style={styles.revenueIcon}>
          <Ionicons name="cash-outline" size={24} color="#FFFFFF" />
        </View>
        <View style={styles.revenueInfo}>
          <Text style={styles.revenueLabel}>
            Doanh thu tháng {revenue.month || statistic.month}
          </Text>
          <Text style={styles.revenueValue}>
            {formatMoney(revenue.totalRevenue)}
          </Text>
        </View>
      </View>

      <View style={styles.yearHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>Thống kê theo năm</Text>
          <Text style={styles.yearSubtitle}>
            Doanh thu và số lượng đơn theo từng tháng
          </Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.yearSelector}
      >
        {yearOptions.map((year) => {
          const selected = selectedYear === year;

          return (
            <TouchableOpacity
              key={year}
              style={[styles.yearButton, selected && styles.yearButtonActive]}
              onPress={() => handleChangeYear(year)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.yearButtonText,
                  selected && styles.yearButtonTextActive,
                ]}
              >
                {year}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.yearRevenueCard}>
        <Text style={styles.yearRevenueLabel}>
          Tổng doanh thu năm {selectedYear}
        </Text>
        <Text style={styles.yearRevenueValue}>
          {formatMoney(totalYearRevenue)}
        </Text>
      </View>

      <Text style={styles.subSectionTitle}>Doanh thu từng tháng</Text>

      {revenueMonths.map((item) => (
        <View key={`revenue-${item.month}`} style={styles.revenueMonthRow}>
          <Text style={styles.monthRowName}>{getMonthName(item.month)}</Text>
          <Text style={styles.monthRowValue}>
            {formatMoney(item.totalRevenue)}
          </Text>
        </View>
      ))}

      <Text style={styles.subSectionTitle}>Số lượng đơn theo tháng</Text>

      {requestMonths.map((item) => (
        <MonthlyRequestItem key={`request-${item.month}`} item={item} />
      ))}

      <View style={styles.note}>
        <Ionicons name="information-circle-outline" size={17} color="#7B8494" />
        <Text style={styles.noteText}>
          Dữ liệu được thống kê từ dữ liệu thực tế của kỹ thuật viên.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: "#F5F6FA",
  },
  contentContainer: {
    paddingHorizontal: 15,
    paddingTop: 14,
    paddingBottom: 30,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: PRIMARY,
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    elevation: 3,
  },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  headerTextWrap: {
    flex: 1,
  },
  heading: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
  },
  subtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 11,
    marginTop: 5,
  },
  refreshButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
  },
  sectionTitle: {
    color: "#202431",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  statCard: {
    width: "48.3%",
    minHeight: 126,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 13,
    marginBottom: 11,
    elevation: 2,
    shadowColor: "#000000",
    shadowOpacity: 0.045,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 3 },
  },
  statIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 9,
  },
  statValue: {
    color: "#202431",
    fontSize: 21,
    fontWeight: "800",
  },
  statTitle: {
    color: "#858D9B",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 5,
    lineHeight: 15,
  },
  revenueCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#172B4D",
    borderRadius: 17,
    padding: 17,
    marginBottom: 23,
  },
  revenueIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: "#F97316",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 13,
  },
  revenueInfo: {
    flex: 1,
  },
  revenueLabel: {
    color: "#D7DFEA",
    fontSize: 12,
    fontWeight: "600",
  },
  revenueValue: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    marginTop: 5,
  },
  yearHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  yearSubtitle: {
    color: "#9299A6",
    fontSize: 11,
    marginTop: -7,
    marginBottom: 12,
  },
  yearSelector: {
    paddingBottom: 14,
    gap: 8,
  },
  yearButton: {
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  yearButtonActive: {
    backgroundColor: PRIMARY,
    borderColor: PRIMARY,
  },
  yearButtonText: {
    color: "#687080",
    fontSize: 12,
    fontWeight: "700",
  },
  yearButtonTextActive: {
    color: "#FFFFFF",
  },
  yearRevenueCard: {
    backgroundColor: "#FFF1E7",
    borderWidth: 1,
    borderColor: "#FFD7BD",
    borderRadius: 15,
    padding: 15,
    marginBottom: 18,
  },
  yearRevenueLabel: {
    color: "#A64B0B",
    fontSize: 12,
    fontWeight: "600",
  },
  yearRevenueValue: {
    color: "#E65C00",
    fontSize: 22,
    fontWeight: "800",
    marginTop: 5,
  },
  subSectionTitle: {
    color: "#343B49",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 9,
    marginTop: 4,
  },
  revenueMonthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 7,
  },
  monthRowName: {
    color: "#687080",
    fontSize: 12,
    fontWeight: "600",
  },
  monthRowValue: {
    color: "#202431",
    fontSize: 12,
    fontWeight: "800",
  },
  monthCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 13,
    marginBottom: 9,
    elevation: 1,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  monthTitle: {
    color: "#202431",
    fontSize: 13,
    fontWeight: "800",
  },
  monthTotal: {
    color: PRIMARY,
    fontSize: 11,
    fontWeight: "800",
  },
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    rowGap: 12,
  },
  statusItem: {
    width: "50%",
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 6,
  },
  statusLabel: {
    color: "#7A8290",
    fontSize: 10,
    flex: 1,
  },
  statusValue: {
    color: "#252B38",
    fontSize: 11,
    fontWeight: "800",
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    color: "#B91C1C",
    fontSize: 12,
  },
  retryText: {
    color: "#DC2626",
    fontSize: 12,
    fontWeight: "800",
  },
  note: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 7,
    marginTop: 12,
  },
  noteText: {
    flex: 1,
    color: "#9299A6",
    fontSize: 11,
    lineHeight: 16,
  },
  loadingContainer: {
    minHeight: 260,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F5F6FA",
  },
  loadingText: {
    color: "#858D9B",
    fontSize: 13,
    marginTop: 10,
  },
});
