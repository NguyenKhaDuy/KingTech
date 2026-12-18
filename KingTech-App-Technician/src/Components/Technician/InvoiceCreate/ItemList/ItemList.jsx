import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import ItemCard from "../ItemCard/ItemCard";

export default function ItemList({ items = [], setItems }) {
  const addItem = () => {
    setItems((previous) => [
      ...previous,
      {
        name: "",
        quantity: "1",
        price: "0",
      },
    ]);
  };

  const removeItem = (index) => {
    setItems((previous) => previous.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    setItems((previous) =>
      previous.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  return (
    <View>
      {items.map((item, index) => (
        <ItemCard
          key={index}
          index={index}
          item={item}
          onChange={(field, value) => updateItem(index, field, value)}
          onRemove={() => removeItem(index)}
          canRemove={items.length > 1}
        />
      ))}

      <TouchableOpacity
        style={styles.addButton}
        onPress={addItem}
        activeOpacity={0.8}
      >
        <Ionicons name="add-circle-outline" size={20} color="#EA580C" />
        <Text style={styles.addText}>Thêm vật liệu</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    height: 47,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#FDBA74",
    borderStyle: "dashed",
    backgroundColor: "#FFF7ED",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },

  addText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#EA580C",
  },
});
