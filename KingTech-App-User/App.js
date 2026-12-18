import React, { useRef, useEffect } from "react";
import {
  createNavigationContainerRef,
  NavigationContainer,
} from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import { Toast, setToastRef } from "./src/utils/showToast";

import IntroScreen from "./src/Screens/User/Intro/IntroScreen";
import LoginScreen from "./src/Screens/Auth/LoginScreen";
import RegisterScreen from "./src/Screens/Auth/RegisterScreen";
import BottomTabs from "./src/Navigation/BottomTabs";
import WorkerDetailScreen from "./src/Screens/User/WorkerDetail/WorkerDetailScreen";
import InvoiceDetailScreen from "./src/Screens/User/InvoiceDetail/InvoiceDetailScreen";
import RequestDetailScreen from "./src/Screens/User/RequestDetail/RequestDetailScreen";
import ReviewScreen from "./src/Screens/User/Review/ReviewScreen";
import EditProfileScreen from "./src/Screens/User/EditProfile/EditProfileScreen";
import ChangePasswordScreen from "./src/Screens/User/ChangePassword/ChangePasswordScreen";
import OtpScreen from "./src/Screens/Otp/OtpScreen";
import ChangeEmailScreen from "./src/Screens/User/ChangeEmail/ChangeEmailScreen";
import HelpScreen from "./src/Screens/User/Help/HelpScreen";
import NotificationScreen from "./src/Screens/User/Notification/NotificationScreen";
import NotificationDetailScreen from "./src/Screens/User/NotificationDetail/NotificationDetailScreen";
import StartScreen from "./src/Screens/StartScreen/StartScreen";
import AIScreen from "./src/Screens/User/AIScreen/AIScreen";
import { NotificationProvider } from "./src/Contexts/NotificationProvider ";
import PaymentDeepLinkHandler from "./src/Navigation/PaymentDeepLinkHandler";
import KingTechPayScreen from "./src/Screens/KingTechPayScreen/KingTechPayScreen";
import WalletTransactionsScreen from "./src/Screens/WalletTransactionsScreen/WalletTransactionsScreen";
import VoucherDetailScreen from "./src/Screens/User/VoucherDetail/VoucherDetailScreen";
import ForgotPasswordScreen from "./src/Screens/Auth/ForgotPasswordScreen";
import ResetPasswordScreen from "./src/Screens/Auth/ResetPasswordScreen";
import PaymentSuccess from "./src/Screens/User/Request/PaymentSuccess";
import PaymentFailed from "./src/Screens/User/Request/PaymentFailed";
import "./src/Contexts/NotificationHandler";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
const Stack = createStackNavigator();

export default function App() {
  const toastRef = useRef();

  useEffect(() => {
    setToastRef(toastRef.current);
  }, []);

  useEffect(() => {
    const setup = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      console.log("Permission:", status);
    };

    setup();
  }, []);

  useEffect(() => {
    if (Platform.OS === "android") {
      Notifications.setNotificationChannelAsync("default", {
        name: "default",
        importance: Notifications.AndroidImportance.MAX,
        sound: true,
        vibrationPattern: [0, 250, 250, 250],
        icon: "notification-icon",
      });
    }
  }, []);

  return (
    <NotificationProvider>
      <NavigationContainer>
        <PaymentDeepLinkHandler />
        <Stack.Navigator initialRouteName="StartScreen">
          <Stack.Screen name="StartScreen" component={StartScreen} />
          <Stack.Screen
            name="Intro"
            component={IntroScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="WorkerDetail"
            component={WorkerDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="CustomerMain"
            component={BottomTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="TechnicianMain" options={{ headerShown: false }}>
            {(props) => (
              <>
                <TechnicianLocationTracker />
                <TechnicianBottomTabs {...props} />
              </>
            )}
          </Stack.Screen>
          <Stack.Screen
            name="InvoiceDetail"
            component={InvoiceDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="RequestDetail"
            component={RequestDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ReviewScreen"
            component={ReviewScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="EditProfile"
            component={EditProfileScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ChangePassword"
            component={ChangePasswordScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="OtpScreen"
            component={OtpScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ChangeEmail"
            component={ChangeEmailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Help"
            component={HelpScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="NotificationScreen"
            component={NotificationScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="NotificationDetail"
            component={NotificationDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AI KINGTECH"
            component={AIScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="KingTechPay"
            component={KingTechPayScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="WalletTransactions"
            component={WalletTransactionsScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="PaymentSuccess"
            component={PaymentSuccess}
            options={{
              headerShown: false,
            }}
          />

          <Stack.Screen
            name="PaymentFailed"
            component={PaymentFailed}
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="VoucherDetail"
            component={VoucherDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{
              headerShown: false,
              animation: "slide_from_right",
            }}
          />

          <Stack.Screen
            name="ResetPassword"
            component={ResetPasswordScreen}
            options={{
              headerShown: false,
              animation: "slide_from_right",
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>

      <Toast ref={toastRef} />
    </NotificationProvider>
  );
}
