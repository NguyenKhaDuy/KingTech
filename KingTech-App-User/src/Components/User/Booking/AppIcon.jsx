import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { COLORS } from "./bookingConstants";
export default function AppIcon({ name, size = 21, color = COLORS.primary }) {
  return <Ionicons name={name} size={size} color={color} accessible={false} />;
}
