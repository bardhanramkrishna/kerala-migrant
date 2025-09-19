// File: migrant-dashboard.js

import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams } from 'expo-router';
import { arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db, storage } from '../lib/firebaseConfig'; // <-- Corrected path to firebaseConfig
import i18n from './translations';

export default function MigrantDashboardScreen() {
  const params = useLocalSearchParams();
  const { phoneNumber } = params; // Get the phone number passed from the login screen
  
  const [migrantData, setMigrantData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [description, setDescription] = useState('');
  const [selectedImageUri, setSelectedImageUri] = useState(null);

  const fetchMigrantData = async () => {
    if (!phoneNumber) {
      console.error("No phone number provided.");
      setLoading(false);
      return;
    }

    try {
      const migrantDocRef = doc(db, 'migrants', phoneNumber);
      const migrantDocSnap = await getDoc(migrantDocRef);

      if (migrantDocSnap.exists()) {
        const data = migrantDocSnap.data();
        setMigrantData(data);
      } else {
        console.log("No such migrant document!");
        setMigrantData(null);
      }
    } catch (error) {
      console.error("Failed to fetch migrant data:", error);
      Alert.alert(i18n.t('error'), i18n.t('failedToFetchData'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMigrantData();
  }, [phoneNumber]);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(i18n.t('permissionDenied'), i18n.t('cameraRollPermission'));
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setSelectedImageUri(result.assets[0].uri);
    }
  };

  const uploadImageToFirebase = async (uri) => {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, `records/${phoneNumber}/${Date.now()}`);

    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  };

  const handleUpload = async () => {
    if (!description || !selectedImageUri) {
      Alert.alert(i18n.t('error'), i18n.t('uploadFieldsError'));
      return;
    }
    setLoading(true);
    try {
      // 1. Upload image to Firebase Storage
      const imageUrl = await uploadImageToFirebase(selectedImageUri);

      // 2. Create the new record object
      const newRecord = {
        description,
        imageUrl,
        timestamp: new Date().toISOString(),
      };

      // 3. Update the migrant's document with the new record
      const migrantDocRef = doc(db, 'migrants', phoneNumber);
      await updateDoc(migrantDocRef, {
        records: arrayUnion(newRecord),
      });

      Alert.alert(i18n.t('uploadSuccess'), i18n.t('recordUploadedSuccessfully'));

      // 4. Reset form and re-fetch migrant data to show the new record
      setDescription('');
      setSelectedImageUri(null);
      await fetchMigrantData(); // Re-fetch to update UI
      
    } catch (error) {
      console.error("Error uploading record:", error);
      Alert.alert(i18n.t('error'), i18n.t('failedToUploadRecord'));
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00796B" />
        <Text style={styles.loadingText}>{i18n.t('loadingRecords')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{i18n.t('migrantDashboard')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {migrantData ? (
          <View style={styles.profileContainer}>
            <MaterialCommunityIcons name="account-circle" size={80} color="#00796B" />
            <View style={styles.profileText}>
              <Text style={styles.profileName}>{migrantData.fullName || 'N/A'}</Text>
              <Text style={styles.profileInfo}>{i18n.t('id')}: {migrantData.id || 'N/A'}</Text>
              <Text style={styles.profileInfo}>{i18n.t('age')}: {migrantData.age || 'N/A'}</Text>
              <Text style={styles.profileInfo}>{i18n.t('gender')}: {migrantData.gender || 'N/A'}</Text>
              <Text style={styles.profileInfo}>{i18n.t('contact')}: {migrantData.phoneNumber || 'N/A'}</Text>
              <Text style={styles.profileInfo}>{i18n.t('location')}: {migrantData.village || 'N/A'}, {migrantData.city || 'N/A'}, {migrantData.district || 'N/A'}</Text>
              <Text style={styles.profileInfo}>Migration Type: {migrantData.migrantType || 'N/A'}</Text>
              <Text style={styles.profileInfo}>Chronic Diseases: {migrantData.chronicDiseases || 'N/A'}</Text>
              {migrantData.gender === 'Female' && (
                <Text style={styles.profileInfo}>Pregnancy Details: {migrantData.pregnancyDetails || 'N/A'}</Text>
              )}
              {migrantData.migrantType === 'Returnee' && (
                <Text style={styles.profileInfo}>Returnee Details: {migrantData.returneeDetails || 'N/A'}</Text>
              )}
              {migrantData.migrantType === 'Incoming' && (
                <Text style={styles.profileInfo}>Incoming Details: {migrantData.incomingDetails || 'N/A'}</Text>
              )}
            </View>
          </View>
        ) : (
          <Text style={styles.noDataText}>No migrant data found. Please log in again.</Text>
        )}

        {/* Upload Form Section */}
        <View style={styles.uploadForm}>
          <Text style={styles.formTitle}>{i18n.t('uploadNewRecord')}</Text>
          <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
            <MaterialCommunityIcons name="image-plus" size={24} color="#fff" />
            <Text style={styles.imagePickerButtonText}>
              {selectedImageUri ? i18n.t('imageSelected') : i18n.t('selectImage')}
            </Text>
          </TouchableOpacity>
          {selectedImageUri && (
            <Image source={{ uri: selectedImageUri }} style={styles.previewImage} />
          )}
          <TextInput
            style={styles.input}
            placeholder={i18n.t('enterDescription')}
            multiline
            value={description}
            onChangeText={setDescription}
          />
          <TouchableOpacity style={styles.uploadButton} onPress={handleUpload}>
            <MaterialCommunityIcons name="upload" size={24} color="#fff" />
            <Text style={styles.uploadButtonText}>{i18n.t('upload')}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.recordsTitle}>{i18n.t('myMedicalRecords')}</Text>
        
        {migrantData && migrantData.records && migrantData.records.length > 0 ? (
          <View style={styles.recordsList}>
            {migrantData.records.map((record, index) => (
              <View key={index} style={styles.recordItem}>
                {record.imageUrl && (
                  <Image source={{ uri: record.imageUrl }} style={styles.recordImage} />
                )}
                <Text style={styles.recordDescription}>{record.description}</Text>
                <Text style={styles.recordDate}>{new Date(record.timestamp).toLocaleDateString()}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.noRecordsContainer}>
            <Text style={styles.noRecordsText}>{i18n.t('noRecordsFound')}</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E0F7FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#00796B',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    padding: 20,
    paddingTop: 50,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#00796B',
  },
  scrollContent: {
    padding: 25,
    alignItems: 'center',
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 15,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  profileText: {
    marginLeft: 20,
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#00796B',
  },
  profileInfo: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  recordsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#004D40',
    marginBottom: 15,
    alignSelf: 'flex-start',
  },
  recordsList: {
    width: '100%',
  },
  recordItem: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  recordImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 10,
  },
  recordDescription: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  recordDate: {
    fontSize: 12,
    color: '#999',
    alignSelf: 'flex-end',
  },
  noRecordsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noRecordsText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  uploadForm: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#00796B',
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 15,
    minHeight: 100,
    fontSize: 16,
    marginBottom: 15,
    textAlignVertical: 'top',
  },
  imagePickerButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#004D40',
    borderRadius: 12,
    height: 50,
    marginBottom: 15,
  },
  imagePickerButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 15,
    resizeMode: 'cover',
  },
  uploadButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#00796B',
    borderRadius: 12,
    height: 50,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});