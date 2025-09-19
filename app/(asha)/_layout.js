import { Tabs } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { useTranslation } from 'react-i18next';

export default function AshaWorkerTabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs 
      screenOptions={{ 
        headerShown: true, // You can set this to 'false' if you handle headers on each screen
        headerStyle: { backgroundColor: '#00796B' },
        headerTintColor: '#fff',
        tabBarActiveTintColor: '#00796B',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: { backgroundColor: '#E0F7FA' },
      }}>
      <Tabs.Screen 
        name="dashboard"
        options={{
          title: t('dashboard'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="view-dashboard-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="migrant-registration" // Changed name to follow kebab-case convention
        options={{
          title: t('register'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-plus-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="upload-photos" // Changed name to be more descriptive
        options={{
          title: t('upload'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="cloud-upload-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('profile'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-circle-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}