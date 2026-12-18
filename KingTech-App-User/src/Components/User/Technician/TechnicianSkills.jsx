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

export default function TechnicianSkills({ item }) {
  const renderSkill = (skill, index) => (
    <View key={`${skill}-${index}`} style={styles.skillChip}>
      <View style={styles.skillIcon}>
        <Ionicons name="construct-outline" size={12} color="#F97316" />
      </View>

      <Text style={styles.skillText} numberOfLines={1}>
        {skill}
      </Text>
    </View>
  );

  return (
    <View style={styles.sectionBlock}>
      <View style={styles.blockHeader}>
        <View style={styles.blockTitleLeft}>
          <View style={styles.orangeIconBox}>
            <Ionicons name="construct-outline" size={14} color="#F97316" />
          </View>

          <Text style={styles.blockTitle}>Kỹ năng</Text>
        </View>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>{item.skills.length}</Text>
        </View>
      </View>

      {item.skills.length > 0 ? (
        <View style={styles.chipContainer}>{item.skills.map(renderSkill)}</View>
      ) : (
        <View style={styles.emptySkillBox}>
          <Ionicons
            name="information-circle-outline"
            size={15}
            color="#A1A6AE"
          />

          <Text style={styles.emptyText}>Chưa cập nhật kỹ năng</Text>
        </View>
      )}
    </View>
  );
}
