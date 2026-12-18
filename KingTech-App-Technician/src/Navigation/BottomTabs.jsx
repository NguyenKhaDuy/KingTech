import React from "react";
import { View, Text, StyleSheet } from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import HomeScreen from "../Screens/User/Home/HomeScreen";
import TechnicianScreen from "../Screens/User/Technician/TechnicianScreen";
import AccountScreen from "../Screens/User/Account/AccountScreen";
import RequestScreen from "../Screens/User/Request/RequestScreen";
import BookingScreen from "../Screens/User/Booking/BookingScreen";
import AIScreen from "../Screens/User/AIScreen/AIScreen";

const Tab = createBottomTabNavigator();

const ORANGE = "#FF6600";
const GRAY = "#8A8A8A";

const tabConfig = {
  Home: {
    label: "Home",
    icon: "home",
    outline: "home-outline",
  },
  Technician: {
    label: "Technician",
    icon: "construct",
    outline: "construct-outline",
  },
  "AI KINGTECH": {
    label: "AI Kingtech",
    icon: "sparkles",
    outline: "sparkles-outline",
  },
  Booking: {
    label: "Booking",
    icon: "calendar",
    outline: "calendar-outline",
  },
  Request: {
    label: "Request",
    icon: "document-text",
    outline: "document-text-outline",
  },
  Account: {
    label: "Account",
    icon: "person",
    outline: "person-outline",
  },
};

function renderTabIcon(routeName, focused) {
  const config = tabConfig[routeName];

  if (!config) return null;

  return (
    <View style={styles.tabContent}>
      <View
        style={[styles.iconContainer, focused && styles.iconContainerActive]}
      >
        <Ionicons
          name={focused ? config.icon : config.outline}
          size={22}
          color={focused ? ORANGE : GRAY}
        />
      </View>

      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        style={[styles.tabLabel, focused && styles.tabLabelActive]}
      >
        {config.label}
      </Text>
    </View>
  );
}

export default function BottomTabs() {
  return (
    <View style={styles.container}>
      <Tab.Navigator
        initialRouteName="Home"
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarShowLabel: false,

          tabBarIcon: ({ focused }) => renderTabIcon(route.name, focused),

          tabBarStyle: styles.tabBar,
          tabBarItemStyle: styles.tabItem,
          tabBarIconStyle: styles.tabIconStyle,
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Technician" component={TechnicianScreen} />
        <Tab.Screen name="AI KINGTECH" component={AIScreen} />
        <Tab.Screen name="Booking" component={BookingScreen} />
        <Tab.Screen name="Request" component={RequestScreen} />
        <Tab.Screen name="Account" component={AccountScreen} />
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  // Bottom navigation
  tabBar: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 12,
    height: 76,

    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderTopWidth: 0,

    paddingTop: 0,
    paddingBottom: 0,

    elevation: 10,
    shadowColor: "#000000",
    shadowOpacity: 0.09,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  tabItem: {
    height: 76,
    padding: 0,
    margin: 0,
    justifyContent: "center",
    alignItems: "center",
  },

  tabIconStyle: {
    width: "100%",
    height: 76,
    margin: 0,
    justifyContent: "center",
    alignItems: "center",
  },

  tabContent: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },

  // Icon
  iconContainer: {
    width: 38,
    height: 34,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    backgroundColor: "transparent",
  },

  iconContainerActive: {
    backgroundColor: "#FFF1E8",
  },

  // Label
  tabLabel: {
    fontSize: 9,
    color: GRAY,
    fontWeight: "500",
    marginTop: 3,
    textAlign: "center",
  },

  tabLabelActive: {
    color: ORANGE,
    fontWeight: "700",
  },
});
