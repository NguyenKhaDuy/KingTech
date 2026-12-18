import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";

import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import JobCard from "./JobCard";

const PRIMARY = "#FF6B00";

export default function JobListSection({
  jobs,
  loading,
  refreshing,
  onRefresh,
  onViewJob,
  styles,
}) {
  return (
    <View>
      <View style={styles.jobSectionHeader}>
        <View style={styles.sectionTitleContainer}>
          <Text style={styles.sectionTitle}>Công việc cần xử lý</Text>

          <Text style={styles.sectionSubtitle}>
            Các công việc chưa hoàn thành được ưu tiên
          </Text>
        </View>

        <View style={styles.jobCountBadge}>
          <Text style={styles.jobCountText}>{jobs.length} / 3 công việc</Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.jobsLoading}>
          <ActivityIndicator size="small" color={PRIMARY} />

          <Text style={styles.jobsLoadingText}>Đang tải công việc...</Text>
        </View>
      ) : jobs.length > 0 ? (
        jobs.map((item) => (
          <JobCard
            key={item.id}
            item={item}
            onPress={onViewJob}
            styles={styles}
          />
        ))
      ) : (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <MaterialCommunityIcons
              name="clipboard-check-outline"
              size={42}
              color="#16A36A"
            />
          </View>

          <Text style={styles.emptyTitle}>Không có công việc cần xử lý</Text>

          <Text style={styles.emptySubtitle}>
            Các đơn chưa hoàn thành được giao sẽ hiển thị tại đây.
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.refreshJobsButton}
        onPress={onRefresh}
        disabled={refreshing}
        activeOpacity={0.8}
      >
        {refreshing ? (
          <ActivityIndicator size="small" color={PRIMARY} />
        ) : (
          <Ionicons name="refresh" size={15} color={PRIMARY} />
        )}

        <Text style={styles.refreshJobsText}>
          {refreshing ? "Đang làm mới..." : "Làm mới công việc"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
