import React from "react";
import { View, Text, StyleSheet } from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import HomeScreen from "../Screens/User/Home/HomeScreen";
import TechnicianScreen from "../Screens/User/Technician/TechnicianScreen";
import AccountScreen from "../Screens/User/Account/AccountScreen";
import RequestScreen from "../Screens/User/Request/RequestScreen";
import BookingScreen from "../Screens/User/Booking/BookingScreen";
import AIScreen from "../Screens/User/AIScreen/AIScreen";

const Tab = createBottomTabNavigator();

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primaryLight: "#FFF1E8",
  white: "#FFFFFF",
  text: "#172033",
  secondary: "#94A3B8",
  border: "#F1F5F9",
};

const tabConfig = {
  Home: {
    label: "Trang chủ",
    icon: "home",
    outline: "home-outline",
  },
  Technician: {
    label: "Thợ sửa chữa",
    icon: "construct",
    outline: "construct-outline",
  },
  "AI KINGTECH": {
    label: "AI KingTech",
    icon: "sparkles",
    outline: "sparkles-outline",
  },
  Booking: {
    label: "Đặt lịch",
    icon: "calendar",
    outline: "calendar-outline",
  },
  Request: {
    label: "Yêu cầu",
    icon: "document-text",
    outline: "document-text-outline",
  },
  Account: {
    label: "Tài khoản",
    icon: "person",
    outline: "person-outline",
  },
};

// TAB ICON
function TabIcon({ routeName, focused }) {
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
          color={focused ? COLORS.primary : COLORS.secondary}
        />
      </View>

      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
        style={[styles.tabLabel, focused && styles.tabLabelActive]}
      >
        {config.label}
      </Text>
    </View>
  );
}

// BOTTOM TABS
export default function BottomTabs() {
  const insets = useSafeAreaInsets();

  // Chừa khoảng an toàn phía dưới cho Android và iOS.
  const bottomInset = Math.max(insets.bottom, 6);

  return (
    <View style={styles.container}>
      <Tab.Navigator
        initialRouteName="Home"
        screenOptions={({ route }) => ({
          headerShown: false,

          tabBarHideOnKeyboard: true,
          tabBarShowLabel: false,

          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.secondary,

          tabBarIcon: ({ focused }) => (
            <TabIcon routeName={route.name} focused={focused} />
          ),

          // Không dùng position absolute.
          // BottomTab chiếm không gian thật, không che nội dung.
          tabBarStyle: [
            styles.tabBar,
            {
              height: 70 + bottomInset,
              paddingBottom: bottomInset,
            },
          ],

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
    backgroundColor: COLORS.white,
  },

  // BOTTOM NAVIGATION
  tabBar: {
    // Không absolute để không đè nội dung màn hình.
    position: "relative",

    marginHorizontal: 12,
    marginTop: 5,
    marginBottom: 8,

    backgroundColor: COLORS.white,

    borderRadius: 22,
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: COLORS.border,

    paddingTop: 5,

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
    flex: 1,
    height: 70,

    padding: 0,
    margin: 0,

    justifyContent: "center",
    alignItems: "center",
  },

  tabIconStyle: {
    width: "100%",
    height: 65,

    margin: 0,

    justifyContent: "center",
    alignItems: "center",
  },

  // TAB CONTENT
  tabContent: {
    flex: 1,
    width: "100%",

    justifyContent: "center",
    alignItems: "center",

    paddingHorizontal: 1,
  },

  // ICON
  iconContainer: {
    width: 40,
    height: 35,

    borderRadius: 12,

    backgroundColor: "transparent",

    justifyContent: "center",
    alignItems: "center",
  },

  iconContainerActive: {
    backgroundColor: COLORS.primaryLight,
  },

  // LABEL
  tabLabel: {
    fontSize: 9,
    color: COLORS.secondary,

    fontWeight: "600",

    marginTop: 3,

    textAlign: "center",
  },

  tabLabelActive: {
    color: COLORS.primaryDark,
    fontWeight: "800",
  },
});
