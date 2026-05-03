import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';

import { useAuth } from '../services/session';
import { colors } from '../theme';

import HomeScreen from '../screens/HomeScreen';
import AboutScreen from '../screens/AboutScreen';
import ContactScreen from '../screens/ContactScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import ReportsScreen from '../screens/ReportsScreen';
import ReportReviewScreen from '../screens/ReportReviewScreen';
import WorkersScreen from '../screens/WorkersScreen';
import VehicleManagementScreen from '../screens/VehicleManagementScreen';
import RegisterManagerScreen from '../screens/RegisterManagerScreen';
import UserManagementScreen from '../screens/UserManagementScreen';
import BillingScreen from '../screens/BillingScreen';
import SettingsScreen from '../screens/SettingsScreen';
import MoreScreen from '../screens/MoreScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const isAdmin = (u) => u?.role === 'Admin';
const isStaff = (u) => u && u.role !== 'Resident';
const isResident = (u) => u?.role === 'Resident';

const tabIcon = (name) => ({ color, size }) => <Feather name={name} size={size} color={color} />;

const MainTabs = () => {
  const { user } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#fff' },
        headerTitleStyle: { fontWeight: '700', color: colors.textDark },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textLight,
        tabBarStyle: { borderTopColor: colors.border, paddingTop: 4, height: 60 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: tabIcon('home'), title: 'EcoManage' }}
      />

      {isResident(user) && (
        <Tab.Screen
          name="Reports"
          component={ReportsScreen}
          options={{ tabBarIcon: tabIcon('flag'), title: 'Reports' }}
        />
      )}

      {isStaff(user) && (
        <Tab.Screen
          name="Review"
          component={ReportReviewScreen}
          options={{ tabBarIcon: tabIcon('clipboard'), title: 'Review & Tasks' }}
        />
      )}

      {isStaff(user) && (
        <Tab.Screen
          name="Vehicles"
          component={VehicleManagementScreen}
          options={{ tabBarIcon: tabIcon('truck'), title: 'Vehicles' }}
        />
      )}

      {isStaff(user) && (
        <Tab.Screen
          name="Workers"
          component={WorkersScreen}
          options={{ tabBarIcon: tabIcon('users'), title: 'Workers' }}
        />
      )}

      {!!user && (
        <Tab.Screen
          name="Billing"
          component={BillingScreen}
          options={{ tabBarIcon: tabIcon('credit-card'), title: 'Billing' }}
        />
      )}

      <Tab.Screen
        name="More"
        component={MoreScreen}
        options={{ tabBarIcon: tabIcon('menu'), title: 'More' }}
      />
    </Tab.Navigator>
  );
};

const RootNavigator = () => {
  const { ready } = useAuth();

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabs} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: true, title: 'Sign In' }} />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ headerShown: true, title: 'Create Account' }}
      />
      <Stack.Screen name="About" component={AboutScreen} options={{ headerShown: true, title: 'About' }} />
      <Stack.Screen name="Contact" component={ContactScreen} options={{ headerShown: true, title: 'Contact' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, title: 'Settings' }} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: true, title: 'Dashboard' }} />
      <Stack.Screen name="Schedule" component={ScheduleScreen} options={{ headerShown: true, title: 'Schedule' }} />
      <Stack.Screen
        name="RegisterManager"
        component={RegisterManagerScreen}
        options={{ headerShown: true, title: 'Managers' }}
      />
      <Stack.Screen
        name="UserManagement"
        component={UserManagementScreen}
        options={{ headerShown: true, title: 'Residents' }}
      />
    </Stack.Navigator>
  );
};

export default RootNavigator;
