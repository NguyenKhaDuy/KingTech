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
import TechnicianSearch from "./TechnicianSearch";
import TechnicianFilter from "./TechnicianFilter";

export default function TechnicianFilterPanel({
  search,
  setSearch,
  setKeyword,
  skills,
  services,
  selectedSkill,
  setSelectedSkill,
  selectedService,
  setSelectedService,
}) {
  return (
    <View style={styles.filterPanel}>
      <TechnicianSearch {...{ search, setSearch, setSelectedService }} />
      <View style={styles.filterSection}>
        <View style={styles.filterTitleRow}>
          <View style={styles.filterTitleLeft}>
            <Ionicons name="construct-outline" size={17} color="#20242B" />

            <Text style={styles.filterTitle}>Kỹ năng chuyên môn</Text>
          </View>

          <Text style={styles.filterHint}>Chọn một</Text>
        </View>

        <TechnicianFilter
          items={skills}
          selected={selectedSkill}
          setSelected={setSelectedSkill}
        />
      </View>

      <View style={styles.filterSection}>
        <View style={styles.filterTitleRow}>
          <View style={styles.filterTitleLeft}>
            <Ionicons name="briefcase-outline" size={17} color="#20242B" />

            <Text style={styles.filterTitle}>Dịch vụ</Text>
          </View>

          <Text style={styles.filterHint}>Chọn một</Text>
        </View>

        <TechnicianFilter
          items={services}
          selected={selectedService}
          setSelected={(value) => {
            setSelectedService(value);
            if (value !== "Tất cả") {
              setSearch("");
              setKeyword("");
            }
          }}
        />
      </View>
    </View>
  );
}
