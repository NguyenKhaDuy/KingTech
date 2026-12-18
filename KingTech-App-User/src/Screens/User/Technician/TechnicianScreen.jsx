import React from "react";
import { View, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import styles from "../../../Components/User/Technician/technicianStyles";
import useTechnicians from "../../../Components/User/Technician/useTechnicians";
import TechnicianHeader from "../../../Components/User/Technician/TechnicianHeader";
import TechnicianFilterPanel from "../../../Components/User/Technician/TechnicianFilterPanel";
import TechnicianResultHeader from "../../../Components/User/Technician/TechnicianResultHeader";
import TechnicianList from "../../../Components/User/Technician/TechnicianList";
import TechnicianPagination from "../../../Components/User/Technician/TechnicianPagination";
import TechnicianLoading from "../../../Components/User/Technician/TechnicianLoading";

export default function TechnicianScreen({ navigation, route }) {
  const state = useTechnicians(route);

  if (state.loading) return <TechnicianLoading />;

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <TechnicianHeader />

      <View style={styles.content}>
        <ScrollView
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          contentContainerStyle={styles.scrollContent}
        >
          <TechnicianFilterPanel {...state} />

          <TechnicianResultHeader {...state} />

          <TechnicianList {...state} navigation={navigation} />

          <TechnicianPagination {...state} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
