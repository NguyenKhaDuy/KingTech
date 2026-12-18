import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./technicianStyles";

export default function TechnicianServices({ item }) {
  const renderService = (service, index) => (
    <View key={`${service}-${index}`} style={styles.serviceChip}>
      <Ionicons name="briefcase-outline" size={12} color="#687181" />

      <Text style={styles.serviceText} numberOfLines={1}>
        {service}
      </Text>
    </View>
  );

  return (
    <View style={styles.sectionBlock}>
      <View style={styles.blockHeader}>
        <View style={styles.blockTitleLeft}>
          <View style={styles.grayIconBox}>
            <Ionicons name="briefcase-outline" size={14} color="#687181" />
          </View>

          <Text style={styles.blockTitle}>Dịch vụ</Text>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{item.services.length}</Text>
        </View>
      </View>

      {item.services.length > 0 ? (
        <View style={styles.chipContainer}>
          {item.services.map(renderService)}
        </View>
      ) : (
        <View style={styles.emptySkillBox}>
          <Ionicons
            name="information-circle-outline"
            size={15}
            color="#A1A6AE"
          />

          <Text style={styles.emptyText}>Chưa cập nhật dịch vụ</Text>
        </View>
      )}
    </View>
  );
}
