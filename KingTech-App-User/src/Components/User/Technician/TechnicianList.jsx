
import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

import styles from "./technicianStyles";
import TechnicianCard from "./TechnicianCard";
import TechnicianEmpty from "./TechnicianEmpty";

export default function TechnicianList({
  pageError,
  loadingPage,
  filtered,
  page,
  fetchTechnicians,
  resetFilters,
  navigation,
}) {
  return (
    <>
      {pageError ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyDescription}>
            {pageError}
          </Text>

          <TouchableOpacity
            style={styles.resetButton}
            onPress={() => fetchTechnicians(page)}
            disabled={loadingPage}
          >
            <Text style={styles.resetButtonText}>
              Thử lại
            </Text>
          </TouchableOpacity>
        </View>
      ) : loadingPage ? (
        <ActivityIndicator
          size="large"
          color="#F97316"
          style={{ marginVertical: 24 }}
        />
      ) : filtered.length > 0 ? (
        filtered.map((item) => (
          <TechnicianCard
            key={item.id}
            item={item}
            navigation={navigation}
          />
        ))
      ) : (
        <TechnicianEmpty resetFilters={resetFilters} />
      )}
    </>
  );
}
