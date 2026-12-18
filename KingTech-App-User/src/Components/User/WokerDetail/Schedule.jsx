import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Section, { common as s } from "./Section";
export default function Schedule({ schedules = [] }) {
  const parse = (date, sort = false) => {
    if (!date) return null;
    if (Array.isArray(date)) {
      const [y, m, d] = date;
      return new Date(y, m - 1, d);
    }
    if (typeof date === "string" && /^\d{8}$/.test(date)) {
      const y = date.slice(0, 4),
        m = date.slice(4, 6),
        d = date.slice(6, 8);
      return sort ? new Date(y, m - 1, d) : new Date(`${y}-${m}-${d}`);
    }
    if (typeof date === "string" && date.includes("-")) {
      const [d, m, y] = date.split("-");
      return new Date(`${y}-${m}-${d}`);
    }
    return new Date(date);
  };
  const formatDate = (date) => {
    try {
      const p = parse(date);
      return !p || isNaN(p.getTime()) ? "" : p.toLocaleDateString("vi-VN");
    } catch (err) {
      return "";
    }
  };
  const normalizeTime = (t) => {
    if (!t) return "";
    if (typeof t === "string") return t.replace(/,/g, ":").slice(0, 5);
    if (Array.isArray(t)) {
      const [h, m] = t;
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    }
    if (typeof t === "object")
      return `${String(t.hour ?? 0).padStart(2, "0")}:${String(t.minute ?? 0).padStart(2, "0")}`;
    return "";
  };
  const sortedSchedules = [...schedules].sort(
    (a, b) =>
      (parse(b.date, true)?.getTime() || 0) -
      (parse(a.date, true)?.getTime() || 0),
  );
  return (
    <Section title="Lịch làm việc" icon="calendar-outline">
      <View style={s.card}>
        {sortedSchedules.length === 0 ? (
          <Text style={s.empty}>Chưa có lịch</Text>
        ) : (
          sortedSchedules.map((v, i) => (
            <View
              key={i}
              style={[
                s.row,
                s.line,
                i === sortedSchedules.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <View style={s.icon}>
                <Ionicons name="calendar-outline" size={20} color="#F97316" />
              </View>
              <Text style={[s.value, { flex: 1 }]}>{formatDate(v.date)}</Text>
              <Text
                style={{ color: "#C2410C", fontWeight: "700", fontSize: 13 }}
              >
                {normalizeTime(v.time_start)} - {normalizeTime(v.time_end)}
              </Text>
            </View>
          ))
        )}
      </View>
    </Section>
  );
}
