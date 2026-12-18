import React from "react";
import { View, Text, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./profileStyles";

export default function FormInput({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  maxLength,
  multiline = false,
}) {
  return (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, multiline && styles.multilineWrapper]}>
        <Ionicons
          name={icon}
          size={19}
          color="#94A3B8"
          style={multiline ? styles.multilineIcon : undefined}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#A0AEC0"
          keyboardType={keyboardType}
          maxLength={maxLength}
          multiline={multiline}
          style={[styles.input, multiline && styles.multilineInput]}
          autoCorrect={false}
        />
      </View>
    </View>
  );
}
