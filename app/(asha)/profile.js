import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { db } from '../../lib/firebaseConfig';
import { useTranslation } from 'react-i18next'; // <-- Use the hook

export default function AshaProfileScreen() {
  const [ashaWorker, setAshaWorker] = useState(null);
  const { t } = useTranslation(); // <-- Initialize the hook

  useEffect(() => {
    const fetchAshaProfile = async () => {
      try {
        // ➡️ Replace 'asha123' with a dynamically passed ID.
        // For a full app, this ID would come from a user state or authentication context
        const ashaWorkerId = 'asha123'; 
        const docRef = doc(db, 'asha_workers', ashaWorkerId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setAshaWorker(docSnap.data());
        } else {
          console.log("No profile found!");
        }
      } catch (error) {
        console.error("Error fetching ASHA profile:", error);
      }
    };

    fetchAshaProfile();
  }, []);

  if (!ashaWorker) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00796B" />
        <Text>{t('loadingProfile')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#00796B', '#48C9B0']} style={styles.header}>
        <Image source={{ uri: ashaWorker.photoUrl }} style={styles.avatar} />
        <Text style={styles.name}>{ashaWorker.name}</Text>
        <Text style={styles.profession}>{t('profession')}: {ashaWorker.profession}</Text>
        <Text style={styles.experience}>{t('experience')}: {ashaWorker.experience}</Text>
      </LinearGradient>

      <View style={styles.infoSection}>
        <View style={styles.infoCard}>
          <MaterialCommunityIcons name="hospital-building" size={26} color="#00796B" />
          <Text style={styles.infoText}>{t('hospital')}: {ashaWorker.hospital}</Text>
        </View>

        <View style={styles.infoCard}>
          <MaterialCommunityIcons name="map-marker" size={26} color="#00796B" />
          <Text style={styles.infoText}>{t('location')}: {ashaWorker.location}</Text>
        </View>

        <View style={styles.infoCard}>
          <MaterialCommunityIcons name="account-heart" size={26} color="#00796B" />
          <Text style={styles.infoText}>{t('patients')}: {ashaWorker.patients}</Text>
        </View>

        <Text style={styles.contactTitle}>{t('contactInformation')}</Text>
        <View style={styles.contactCard}>
          <TouchableOpacity onPress={() => Linking.openURL(`tel:${ashaWorker.phone}`)} style={styles.contactItem}>
            <MaterialCommunityIcons name="phone" size={26} color="#00796B" />
            <Text style={styles.contactText}>{ashaWorker.phone}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => Linking.openURL(`mailto:${ashaWorker.email}`)} style={styles.contactItem}>
            <MaterialCommunityIcons name="email" size={26} color="#00796B" />
            <Text style={styles.contactText}>{ashaWorker.email}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0FDFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 40,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: '#fff',
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  name: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
  },
  profession: {
    fontSize: 18,
    color: '#E0F7FA',
    marginTop: 4,
  },
  experience: {
    fontSize: 14,
    color: '#DFF9F4',
    marginTop: 6,
    fontStyle: 'italic',
  },
  infoSection: {
    marginTop: 30,
    paddingHorizontal: 20,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  infoText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    flexShrink: 1,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#004D40',
    marginVertical: 10,
  },
  contactCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactText: {
    fontSize: 16,
    marginLeft: 10,
    color: '#333',
  },
});