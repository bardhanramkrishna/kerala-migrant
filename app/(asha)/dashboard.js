// File: app/(asha)/dashboard.js

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next'; // ⬅️ IMPORT THE HOOK

export default function AshaWorkerDashboardScreen() {
  // ⬅️ USE THE HOOK
  const { t } = useTranslation();

  // ⬅️ UPDATE NAVIGATION PATHS
  // Paths should match the file names in your app/(asha)/ directory
  const handleRegisterMigrant = () => router.push('/(asha)/migrant-registration');
  const handleUpdateRecords = () => router.push('/(asha)/upload-photos');
  const handleProfile = () => router.push('/(asha)/profile');
  const handleScheduleVisit = () => {
    // This path is not in the layout, so it will open as a new screen
    router.push('/(asha)/schedule-visit'); 
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <MaterialCommunityIcons name="account-heart" size={40} color="#004D40" style={{ marginRight: 10 }} />
        <View>
          <Text style={styles.welcomeText}>{t('welcome')}, Anitha</Text>
          <Text style={styles.dashboardTitle}>{t('healthWorkerDashboard')}</Text>
        </View>
      </View>

      {/* Quick Access Section */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="lightning-bolt" size={24} color="#00796B" style={{ marginRight: 10 }} />
          <View>
            <Text style={styles.cardTitle}>{t('quickAccess')}</Text>
            <Text style={styles.cardSubtitle}>{t('commonActions')}</Text>
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.accessButton} onPress={handleRegisterMigrant}>
            <MaterialCommunityIcons name="account-plus" size={24} color="#00796B" />
            <Text style={styles.accessButtonText}>{t('registerMigrant')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.accessButton} onPress={handleUpdateRecords}>
            <MaterialCommunityIcons name="file-document-edit" size={24} color="#00796B" />
            <Text style={styles.accessButtonText}>{t('updateRecords')}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.accessButton} onPress={handleProfile}>
            <MaterialCommunityIcons name="account" size={24} color="#00796B" />
            <Text style={styles.accessButtonText}>{t('profile')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.accessButton} onPress={handleScheduleVisit}>
            <MaterialCommunityIcons name="calendar" size={24} color="#00796B" />
            <Text style={styles.accessButtonText}>{t('scheduleVisit')}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Analytics Section */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="chart-bar" size={24} color="#00796B" style={{ marginRight: 10 }} />
          <View>
            <Text style={styles.cardTitle}>{t('analytics')}</Text>
            <Text style={styles.cardSubtitle}>{t('today')}</Text>
          </View>
        </View>
        <View style={styles.analyticsItem}>
          <Text style={styles.analyticsText}>{t('migrantsRegisteredToday')}</Text>
          <Text style={styles.analyticsValue}>12</Text>
        </View>
      </View>

      {/* Notifications Section */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="bell" size={24} color="#00796B" style={{ marginRight: 10 }} />
          <Text style={styles.cardTitle}>{t('notifications')}</Text>
        </View>
        <Text style={styles.notificationText}>✅ 3 New Migrants need health checkup</Text>
        <Text style={styles.notificationText}>⚠️ 1 Visit overdue for follow-up</Text>
      </View>

      {/* Tips Section */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <MaterialCommunityIcons name="lightbulb-on" size={24} color="#00796B" style={{ marginRight: 10 }} />
          <Text style={styles.cardTitle}>{t('tips')}</Text>
        </View>
        <Text style={styles.tipText}>{t('drinkWater')}</Text>
      </View>

      <Text style={styles.consentText}>{t('ensureConsent')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#E0F7FA',
    padding: 20,
    paddingTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#004D40',
  },
  dashboardTitle: {
    fontSize: 14,
    color: '#00796B',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#004D40',
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#777',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  accessButton: {
    flex: 1,
    backgroundColor: '#E0F7FA',
    borderRadius: 15,
    paddingVertical: 15,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  accessButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#00796B',
    marginTop: 5,
    textAlign: 'center',
  },
  analyticsItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  analyticsText: {
    fontSize: 16,
    color: '#333',
  },
  analyticsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00796B',
  },
  notificationText: {
    fontSize: 14,
    color: '#444',
    marginBottom: 5,
  },
  tipText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#555',
  },
  consentText: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 50,
  },
});