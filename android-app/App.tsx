import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { colors } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer
        theme={{
          dark: true,
          colors: {
            primary: colors.blue,
            background: colors.bg,
            card: colors.bgCard,
            text: colors.text,
            border: colors.border,
            notification: colors.blue,
          },
        }}
      >
        <StatusBar style="light" backgroundColor={colors.bgCard} />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
