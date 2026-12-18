import React from "react";
import { View, StyleSheet, Image } from "react-native";

export default function AIAvatar({ size = 42 }) {
  return (
    <View
      style={[
        styles.avatar,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <Image
        source={require("../../../../assets/logo.png")}
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          resizeMode: "contain",
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 9,
    overflow: "hidden",
  },
});
