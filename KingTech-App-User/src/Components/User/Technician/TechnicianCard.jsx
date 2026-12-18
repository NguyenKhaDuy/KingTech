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
import TechnicianRating from "./TechnicianRating";
import TechnicianSkills from "./TechnicianSkills";
import TechnicianServices from "./TechnicianServices";
import TechnicianBookingButton from "./TechnicianBookingButton";

export default function TechnicianCard({ item, navigation }) {
  return (
    <View key={item.id} style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() =>
          navigation.navigate("WorkerDetail", {
            id: item.id,
          })
        }
      >
        <View style={styles.cardTop}>
          <Image
            source={
              typeof item.avatar === "string"
                ? {
                    uri: item.avatar,
                  }
                : item.avatar
            }
            style={styles.avatar}
          />

          <View style={styles.info}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>

              <View style={styles.verified}>
                <Ionicons name="checkmark" size={11} color="#fff" />
              </View>
            </View>

            <View style={styles.ratingRow}>
              <TechnicianRating rating={item.rating} />

              <Text style={styles.ratingValue}>{item.rating.toFixed(1)}</Text>

              <Text style={styles.ratingLabel}>đánh giá</Text>
            </View>

            {item.location ? (
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color="#858C98" />

                <Text style={styles.locationText} numberOfLines={1}>
                  {item.location}
                </Text>
              </View>
            ) : null}
          </View>

          <Ionicons name="chevron-forward" size={19} color="#B4B8BF" />
        </View>
      </TouchableOpacity>

      <View style={styles.divider} />

      <TechnicianSkills item={item} />
      <TechnicianServices item={item} />
      <TechnicianBookingButton item={item} navigation={navigation} />
    </View>
  );
}
