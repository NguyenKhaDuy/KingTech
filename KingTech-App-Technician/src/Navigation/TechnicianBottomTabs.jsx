import React, { useContext, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from "react-native";

import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import HomeTechnicianScreen from "../Screens/Technician/HomeTechnician/HomeTechnicianScreen";
import ScheduleScreen from "../Screens/Technician/ScheduleScreen/ScheduleScreen";
import JobScreen from "../Screens/Technician/JobList/JobListScreen";
import TechnicianProfileScreen from "../Screens/Technician/TechnicianProfile/TechnicianProfileScreen";

import { NotificationContext } from "../Contexts/NotificationProvider ";
import NotificationTechScreen from "../Screens/Technician/NotificationTech/NotificationTechScreen";

const Tab = createBottomTabNavigator();

const COLORS = {
  primary: "#F97316",
  primaryDark: "#EA580C",
  primarySoft: "#FFF3E8",
  white: "#FFFFFF",
  screen: "#F8FAFC",
  text: "#172033",
  muted: "#94A3B8",
  border: "#EEF1F5",
  danger: "#EF4444",
};

const TAB_CONFIG = {
  HomeTech: {
    label: "Trang chủ",
    activeIcon: "home",
    inactiveIcon: "home-outline",
  },
  Jobs: {
    label: "Lịch làm việc",
    activeIcon: "calendar",
    inactiveIcon: "calendar-outline",
  },
  Noti: {
    label: "Thông báo",
    activeIcon: "notifications",
    inactiveIcon: "notifications-outline",
  },
  Profile: {
    label: "Cá nhân",
    activeIcon: "person",
    inactiveIcon: "person-outline",
  },
};

function TabIcon({ routeName, focused, unreadCount }) {
  const config = TAB_CONFIG[routeName];
  if (!config) return null;

  const isNotification = routeName === "Noti";

  return (
    <View style={styles.tabContent}>
      <View style={styles.iconSlot}>
        <View
          style={[
            styles.iconBackground,
            focused && styles.iconBackgroundActive,
          ]}
        >
          <Ionicons
            name={focused ? config.activeIcon : config.inactiveIcon}
            size={21}
            color={focused ? COLORS.primary : COLORS.muted}
          />
        </View>

        {isNotification && unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {unreadCount > 99 ? "99+" : String(unreadCount)}
            </Text>
          </View>
        )}
      </View>

      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.78}
        style={[styles.tabLabel, focused && styles.tabLabelActive]}
      >
        {config.label}
      </Text>

      {focused ? (
        <View style={styles.activeMark} />
      ) : (
        <View style={styles.inactiveMark} />
      )}
    </View>
  );
}

function CenterJobButton({
  onPress,
  onLongPress,
  accessibilityState,
  accessibilityLabel,
  testID,
  style,
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value) => {
    Animated.spring(scale, {
      toValue: value,
      speed: 25,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  };

  return (
    <TouchableOpacity
      style={[styles.centerButtonWrapper, style]}
      activeOpacity={1}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => animateTo(0.93)}
      onPressOut={() => animateTo(1)}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || "Danh sách công việc"}
      accessibilityState={accessibilityState}
      testID={testID}
    >
      <Animated.View
        style={[styles.centerButtonOuter, { transform: [{ scale }] }]}
      >
        <View style={styles.centerButtonInner}>
          <Ionicons name="briefcase" size={24} color={COLORS.white} />
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function TechnicianTabs() {
  const insets = useSafeAreaInsets();
  const notificationContext = useContext(NotificationContext);
  const unreadCount = Math.max(
    0,
    Number(notificationContext?.unreadCount || 0),
  );

  // Chừa riêng vùng system navigation bên dưới thanh tab.
  // Thanh tab KHÔNG dùng position:absolute nên không phủ lên nội dung màn hình.
  const safeBottomGap =
    Platform.OS === "android"
      ? Math.max(insets.bottom, 8)
      : Math.max(insets.bottom, 8);

  return (
    <View style={styles.root}>
      <Tab.Navigator
        initialRouteName="HomeTech"
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarShowLabel: false,

          // Thanh tab nằm trong layout bình thường, tự dành chỗ cho nội dung.
          tabBarStyle: [
            styles.tabBar,
            {
              marginBottom: safeBottomGap,
            },
          ],

          tabBarItemStyle: styles.tabItem,
          tabBarIconStyle: styles.tabIconStyle,

          tabBarIcon: ({ focused }) => (
            <TabIcon
              routeName={route.name}
              focused={focused}
              unreadCount={unreadCount}
            />
          ),
        })}
      >
        <Tab.Screen
          name="HomeTech"
          component={HomeTechnicianScreen}
          options={{ tabBarAccessibilityLabel: "Trang chủ" }}
        />

        <Tab.Screen
          name="Jobs"
          component={ScheduleScreen}
          options={{ tabBarAccessibilityLabel: "Lịch làm việc" }}
        />

        <Tab.Screen
          name="Job"
          component={JobScreen}
          options={{
            tabBarShowLabel: false,
            tabBarIcon: () => null,
            tabBarButton: (props) => <CenterJobButton {...props} />,
            tabBarAccessibilityLabel: "Danh sách công việc",
          }}
        />

        <Tab.Screen
          name="Noti"
          component={NotificationTechScreen}
          options={{ tabBarAccessibilityLabel: "Thông báo" }}
        />

        <Tab.Screen
          name="Profile"
          component={TechnicianProfileScreen}
          options={{ tabBarAccessibilityLabel: "Cá nhân" }}
        />
      </Tab.Navigator>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.screen,
  },

  // Floating tab bar in normal layout flow (not absolute).
  // This reserves space and prevents the last screen content from being covered.
  tabBar: {
    height: 76,
    marginHorizontal: 12,
    marginTop: 7,
    paddingTop: 4,
    paddingBottom: 3,

    backgroundColor: COLORS.white,
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 25,

    elevation: 9,
    shadowColor: "#172033",
    shadowOpacity: 0.08,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 4 },
  },

  tabItem: {
    flex: 1,
    height: 68,
    padding: 0,
    margin: 0,
    justifyContent: "center",
    alignItems: "center",
  },

  tabIconStyle: {
    width: "100%",
    height: 66,
    margin: 0,
    justifyContent: "center",
    alignItems: "center",
  },

  tabContent: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 1,
  },

  iconSlot: {
    width: 42,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },

  iconBackground: {
    width: 39,
    height: 34,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },

  iconBackgroundActive: {
    backgroundColor: COLORS.primarySoft,
  },

  tabLabel: {
    maxWidth: "100%",
    marginTop: 2,
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "600",
    textAlign: "center",
  },

  tabLabelActive: {
    color: COLORS.primaryDark,
    fontWeight: "800",
  },

  activeMark: {
    width: 14,
    height: 3,
    marginTop: 3,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },

  inactiveMark: {
    width: 14,
    height: 3,
    marginTop: 3,
    backgroundColor: "transparent",
  },

  centerButtonWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    overflow: "visible",
  },

  centerButtonOuter: {
    width: 58,
    height: 58,
    borderRadius: 29,
    padding: 4,
    backgroundColor: COLORS.white,

    shadowColor: COLORS.primaryDark,
    shadowOpacity: 0.18,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },

  centerButtonInner: {
    flex: 1,
    borderRadius: 25,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.primary,
  },

  badge: {
    position: "absolute",
    top: -3,
    right: -7,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: COLORS.danger,
    borderWidth: 1.5,
    borderColor: COLORS.white,
    justifyContent: "center",
    alignItems: "center",
  },

  badgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: "800",
    textAlign: "center",
  },
});
