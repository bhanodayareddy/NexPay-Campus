import "react-native-gesture-handler";
import React, { useEffect, useState } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { View, ActivityIndicator, Text } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import RegisterScreen from "./screens/RegisterScreen";
import LoginScreen from "./screens/LoginScreen";
import DashboardScreen from "./screens/DashboardScreen";
import AddMoneyScreen from "./screens/AddMoneyScreen";
import PassbookScreen from "./screens/PassbookScreen";
import OrdersScreen from "./screens/OrdersScreen";
import SecretCodeScreen from "./screens/SecretCodeScreen";
import ProfileScreen from "./screens/ProfileScreen";

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: "#f8fafc",
  },
};

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState("Login");
  const [savedParent, setSavedParent] = useState(null);

  useEffect(() => {
    checkLoginSession();
  }, []);

  const checkLoginSession = async () => {
    try {
      const parentData = await AsyncStorage.getItem("parentData");

      if (parentData) {
        const parsedParent = JSON.parse(parentData);
        setSavedParent(parsedParent);
        setInitialRoute("Dashboard");
      } else {
        setInitialRoute("Login");
      }
    } catch (error) {
      console.log("SESSION CHECK ERROR:", error.message);
      setInitialRoute("Login");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#f8fafc",
        }}
      >
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Loading app...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerStyle: {
            backgroundColor: "#ffffff",
          },
          headerTintColor: "#0f172a",
          headerTitleStyle: {
            fontWeight: "700",
          },
          contentStyle: {
            backgroundColor: "#f8fafc",
          },
        }}
      >
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{ title: "Parent Registration" }}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ title: "Parent Login" }}
        />
        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
          initialParams={savedParent ? { parent: savedParent } : undefined}
          options={{ title: "NexPay Parent" }}
        />
        <Stack.Screen
          name="Profile"
          component={ProfileScreen}
          options={{ title: "Profile" }}
        />
        <Stack.Screen
          name="AddMoney"
          component={AddMoneyScreen}
          options={{ title: "Add Money" }}
        />
        <Stack.Screen
          name="Passbook"
          component={PassbookScreen}
          options={{ title: "Passbook" }}
        />
        <Stack.Screen
          name="Orders"
          component={OrdersScreen}
          options={{ title: "Purchase History" }}
        />
        <Stack.Screen
          name="SecretCode"
          component={SecretCodeScreen}
          options={{ title: "Change Secret Code" }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}