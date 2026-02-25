import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  LayoutDashboard,
  BookOpen,
  Calculator,
  Brain,
  PieChart,
} from 'lucide-react-native';

import DashboardScreen from '../screens/DashboardScreen';
import BettingJournalScreen from '../screens/BettingJournalScreen';
import KellyCalculatorScreen from '../screens/KellyCalculatorScreen';
import EVCalculatorScreen from '../screens/EVCalculatorScreen';
import MonteCarloScreen from '../screens/MonteCarloScreen';
import PredictionEngineScreen from '../screens/PredictionEngineScreen';
import CycleBettingScreen from '../screens/CycleBettingScreen';
import CapitalAllocationScreen from '../screens/CapitalAllocationScreen';
import CalculatorsMenuScreen from '../screens/CalculatorsMenuScreen';
import CapitalMenuScreen from '../screens/CapitalMenuScreen';

import { colors, typography } from '../theme';

export type ToolsStackParamList = {
  ToolsMenu: undefined;
  KellyCalculator: undefined;
  EVCalculator: undefined;
  MonteCarlo: undefined;
};

export type CapitalStackParamList = {
  CapitalMenu: undefined;
  CapitalAllocation: undefined;
  CycleBetting: undefined;
};

const Tab = createBottomTabNavigator();
const ToolsStack = createNativeStackNavigator<ToolsStackParamList>();
const CapitalStack = createNativeStackNavigator<CapitalStackParamList>();

const screenOptions = {
  headerStyle: { backgroundColor: colors.bgCard },
  headerTintColor: colors.text,
  headerTitleStyle: { fontWeight: '700' as const, fontSize: typography.md },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: colors.bg },
};

function ToolsNavigator() {
  return (
    <ToolsStack.Navigator screenOptions={screenOptions}>
      <ToolsStack.Screen name="ToolsMenu" component={CalculatorsMenuScreen} options={{ title: 'Calculators' }} />
      <ToolsStack.Screen name="KellyCalculator" component={KellyCalculatorScreen} options={{ title: 'Kelly Calculator' }} />
      <ToolsStack.Screen name="EVCalculator" component={EVCalculatorScreen} options={{ title: 'EV Calculator' }} />
      <ToolsStack.Screen name="MonteCarlo" component={MonteCarloScreen} options={{ title: 'Monte Carlo Sim' }} />
    </ToolsStack.Navigator>
  );
}

function CapitalNavigator() {
  return (
    <CapitalStack.Navigator screenOptions={screenOptions}>
      <CapitalStack.Screen name="CapitalMenu" component={CapitalMenuScreen} options={{ title: 'Capital' }} />
      <CapitalStack.Screen name="CapitalAllocation" component={CapitalAllocationScreen} options={{ title: 'Capital Allocation' }} />
      <CapitalStack.Screen name="CycleBetting" component={CycleBettingScreen} options={{ title: 'Cycle Engine' }} />
    </CapitalStack.Navigator>
  );
}

const tabBarStyle = {
  backgroundColor: colors.bgCard,
  borderTopColor: colors.border,
  borderTopWidth: 1,
  paddingBottom: 6,
  paddingTop: 6,
  height: 62,
};

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.bgCard },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700' as const },
        headerShadowVisible: false,
        tabBarStyle,
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' as const },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <LayoutDashboard size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Journal"
        component={BettingJournalScreen}
        options={{
          title: 'Journal',
          tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Tools"
        component={ToolsNavigator}
        options={{
          headerShown: false,
          title: 'Tools',
          tabBarIcon: ({ color, size }) => <Calculator size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="AI"
        component={PredictionEngineScreen}
        options={{
          title: 'AI Engine',
          tabBarIcon: ({ color, size }) => <Brain size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Capital"
        component={CapitalNavigator}
        options={{
          headerShown: false,
          title: 'Capital',
          tabBarIcon: ({ color, size }) => <PieChart size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
