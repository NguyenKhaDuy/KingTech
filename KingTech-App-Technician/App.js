import React, { useRef, useEffect } from "react";
import {
  createNavigationContainerRef,
  NavigationContainer,
} from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";

import { Toast, setToastRef } from "./src/utils/showToast";

import IntroScreen from "./src/Screens/IntroScreen/IntroScreen";
import LoginScreen from "./src/Screens/Auth/LoginScreen";
import RegisterScreen from "./src/Screens/Auth/RegisterScreen";
import EditProfileScreen from "./src/Screens/Technician/EditProfile/EditProfileScreen";
import ChangePasswordScreen from "./src/Screens/Technician/ChangePassword/ChangePasswordScreen";
import OtpScreen from "./src/Screens/Otp/OtpScreen";
import ChangeEmailScreen from "./src/Screens/Technician/ChangeEmail/ChangeEmailScreen";
import NotificationScreen from "./src/Screens/Technician/Notification/NotificationScreen";
import TechnicianBottomTabs from "./src/Navigation/TechnicianBottomTabs";
import InvoiceCreateScreen from "./src/Screens/Technician/InvoiceCreate/InvoiceCreateScreen";
import InvoiceDetailTechScreen from "./src/Screens/Technician/InvoiceDetail/InvoiceDetailTechScreen ";
import RequestTechDetailScreen from "./src/Screens/Technician/RequestTechDetail/RequestTechDetailScreen";
import UpdateRequestStatusScreen from "./src/Screens/Technician/UpdateRequestStatus/UpdateRequestStatusScreen";
import NotificationTechDetailScreen from "./src/Screens/Technician/NotificationTechDetail/NotificationTechDetailScreen";
import TechSkillManagerScreen from "./src/Screens/Technician/TechSkillManager/TechSkillManagerScreen";
import TechLocationManagerScreen from "./src/Screens/Technician/TechLocationManager/TechLocationManagerScreen";
import TechServiceManagerScreen from "./src/Screens/Technician/TechnicianServiceManager/TechServiceManagerScreen";
import StartScreen from "./src/Screens/StartScreen/StartScreen";
import TechDebtPaymentManage from "./src/Screens/Technician/TechDebtPaymentManage/TechDebtPaymentManage";
import { NotificationProvider } from "./src/Contexts/NotificationProvider ";
import DebtPaymentSuccess from "./src/Screens/Technician/TechDebtPaymentManage/DebtPaymentSuccess";
import DebtPaymentFailed from "./src/Screens/Technician/TechDebtPaymentManage/DebtPaymentFailed";
import PaymentDeepLinkHandler from "./src/Navigation/PaymentDeepLinkHandler";
import KingTechPayScreen from "./src/Screens/KingTechPayScreen/KingTechPayScreen";
import WalletTransactionsScreen from "./src/Screens/WalletTransactionsScreen/WalletTransactionsScreen";
import "./src/Contexts/NotificationHandler";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import TechnicianLocationTracker from "./src/Components/Technician/TechnicianLocationTracker/TechnicianLocationTracker";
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
          <Stack.Screen name="TechnicianMain" options={{ headerShown: false }}>
            {(props) => (
              <>
                <TechnicianLocationTracker />
                <TechnicianBottomTabs {...props} />
              </>
            )}
          </Stack.Screen>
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
            name="NotificationScreen"
            component={NotificationScreen}
            options={{ headerShown: false }}
          />

          <Stack.Screen
            name="InvoiceCreate"
            component={InvoiceCreateScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="InvoiceTechDetail"
            component={InvoiceDetailTechScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="RequestTechDetail"
            component={RequestTechDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="UpdateRequestStatus"
            component={UpdateRequestStatusScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="NotificationTechDetail"
            component={NotificationTechDetailScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="TechSkillManage"
            component={TechSkillManagerScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="TechLocationManage"
            component={TechLocationManagerScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="TechServiceManage"
            component={TechServiceManagerScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="TechDebtPaymentManage"
            component={TechDebtPaymentManage}
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen
            name="DebtPaymentSuccess"
            component={DebtPaymentSuccess}
            options={{
              headerShown: false,
            }}
          />

          <Stack.Screen
            name="DebtPaymentFailed"
            component={DebtPaymentFailed}
            options={{
              headerShown: false,
            }}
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
        </Stack.Navigator>
      </NavigationContainer>

      <Toast ref={toastRef} />
    </NotificationProvider>
  );
}
