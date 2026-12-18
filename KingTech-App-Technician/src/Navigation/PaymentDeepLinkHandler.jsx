import React, { useEffect } from "react";
import { Linking } from "react-native";
import { useNavigation } from "@react-navigation/native";

const PaymentDeepLinkHandler = () => {
  const navigation = useNavigation();

  useEffect(() => {
    const handleDeepLink = ({ url }) => {

      if (!url) return;

      if (url.includes("payment-debt/success")) {

        navigation.navigate("DebtPaymentSuccess");
      } else if (url.includes("payment-debt/failed")) {
        navigation.navigate("DebtPaymentFailed");
      }
    };

    const subscription = Linking.addEventListener(
      "url",
      handleDeepLink
    );

    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink({ url });
      }
    });

    return () => {
      subscription.remove();
    };
  }, [navigation]);

  return null;
};

export default PaymentDeepLinkHandler;