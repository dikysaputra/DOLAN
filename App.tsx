import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BookOpen, Home, Trophy, User } from 'lucide-react-native';
import { gameService } from './src/services/gameService';
import { BerandaScreen } from './src/screens/BerandaScreen';
import { LatihanPlayScreen } from './src/screens/LatihanPlayScreen';
import { LatihanScreen } from './src/screens/LatihanScreen';
import { MasukArenaScreen } from './src/screens/MasukArenaScreen';
import { NotifikasiScreen } from './src/screens/NotifikasiScreen';
import { PeringkatScreen } from './src/screens/PeringkatScreen';
import { ProfilScreen } from './src/screens/ProfilScreen';
import { RebutSawahScreen } from './src/screens/RebutSawahScreen';
import { SpeedClashScreen } from './src/screens/SpeedClashScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import type { MainTabParamList, RootStackParamList } from './src/types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#2F5FE8',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: {
          height: 64,
          paddingTop: 6,
          paddingBottom: 8,
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Beranda"
        component={BerandaScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Latihan"
        component={LatihanScreen}
        options={{
          tabBarIcon: ({ color, size }) => <BookOpen size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Peringkat"
        component={PeringkatScreen}
        options={{
          tabBarIcon: ({ color, size }) => <Trophy size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Profil"
        component={ProfilScreen}
        options={{
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  useEffect(() => {
    void gameService.hydrate();
  }, []);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="MasukArena" component={MasukArenaScreen} />
          <Stack.Screen name="SpeedClash" component={SpeedClashScreen} />
          <Stack.Screen name="RebutSawah" component={RebutSawahScreen} />
          <Stack.Screen name="LatihanPlay" component={LatihanPlayScreen} />
          <Stack.Screen name="Notifikasi" component={NotifikasiScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
