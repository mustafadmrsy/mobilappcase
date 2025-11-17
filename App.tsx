/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider as PaperProvider, MD3LightTheme } from 'react-native-paper';
import DailyEntryScreen from './src/screens/DailyEntryScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import { DiaryProvider } from './src/contexts/DiaryContext';

export type RootStackParamList = {
  DailyEntry: undefined;
  History: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  const theme = {
    ...MD3LightTheme,
    colors: {
      ...MD3LightTheme.colors,
      primary: '#4F46E5',
      secondary: '#22C55E',
      surface: '#FFFFFF',
      background: '#F8FAFC',
    },
  } as const;

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <DiaryProvider>
          <NavigationContainer>
            <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <Stack.Navigator>
              <Stack.Screen
                name="DailyEntry"
                component={DailyEntryScreen}
                options={{ title: 'AI Günlük Asistanım' }}
              />
              <Stack.Screen
                name="History"
                component={HistoryScreen}
                options={{ title: 'Geçmiş ve Haftalık Özet' }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </DiaryProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

export default App;
