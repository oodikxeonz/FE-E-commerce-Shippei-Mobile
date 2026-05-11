import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { FontAwesome } from '@expo/vector-icons'; 

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#ee4d2d', 
        tabBarInactiveTintColor: '#71717a', 
        headerShown: false,
        tabBarButton: HapticTab,
        
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: 'bold',
          marginTop: 4,
        },
        
        tabBarStyle: {
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? 25 : 15,
          left: 20,
          right: 20,
          elevation: 0, 
          backgroundColor: '#18181b', 
          borderRadius: 24, 
          height: 65,
          paddingBottom: Platform.OS === 'ios' ? 18 : 10,
          paddingTop: 10,
          borderTopWidth: 0, 
          
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.5,
          shadowRadius: 15,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Katalog',
          // 👇 Pake icon shopping-bag buat Home/Katalog
          tabBarIcon: ({ color }) => <FontAwesome size={24} name="shopping-bag" color={color} />,
        }}
      />
      <Tabs.Screen
        name="riwayat"
        options={{
          title: 'Riwayat',
          // 👇 Pake icon history/clock buat Riwayat
          tabBarIcon: ({ color }) => <FontAwesome size={24} name="history" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          // 👇 Pake icon user buat Profile
          tabBarIcon: ({ color }) => <FontAwesome size={24} name="user" color={color} />,
        }}
      />
    </Tabs>
  );
}