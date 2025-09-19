// File: doctor-dashboard.js

import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db, storage } from '../lib/firebaseConfig';

export default function DoctorDashboardScreen() {
  const [patientId, setPatientId] = useState('');
  const [patientDetails, setPatientDetails] = useState(null);
  const [description, setDescription] = useState('');
  const [selectedImageUri, setSelectedImageUri] = useState(null);
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  const handleSearch = async () => {
    if (!patientId) {
      Alert.alert(t('invalidInput'), t('enterPatientId'));
      return;
    }
    setLoading(true);
    setPatientDetails(null); // Clear previous patient data
    try {
      const patientDocRef = doc(db, 'migrants', patientId);
      const patientDocSnap = await getDoc(patientDocRef);

      if (patientDocSnap.exists()) {
        const patientData = patientDocSnap.data();
        setPatientDetails(patientData);
        Alert.alert(t('patientFound'), `${patientData.fullName}`);
      } else {
        Alert.alert(t('notFound'), t('noPatientFound'));
      }
    } catch (error) {
      console.error("Error fetching patient:", error);
      Alert.alert(t('error'), t('failedToFetchPatient'));
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('permissionDenied'), t('cameraRollPermission'));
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
    const storageRef = ref(storage, `records/${patientId}/${Date.now()}`);

    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  };

  const handleUpload = async () => {
    if (!patientDetails || !description || !selectedImageUri) {
      Alert.alert(t('error'), t('uploadFieldsError'));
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

      // 3. Update the patient's document with the new record
      const patientDocRef = doc(db, 'migrants', patientId);
      await updateDoc(patientDocRef, {
        records: arrayUnion(newRecord),
      });

      Alert.alert(t('uploadSuccess'), t('recordUploadedSuccessfully'));

      // 4. Reset form and re-fetch patient data to show the new record
      setDescription('');
      setSelectedImageUri(null);
      await handleSearch(); // Re-run search to update the UI
      
    } catch (error) {
      console.error("Error uploading record:", error);
      Alert.alert(t('error'), t('failedToUploadRecord'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#00796B" />
          <Text style={styles.loadingText}>{t('loading')}</Text>
        </View>
      )}
      <MaterialCommunityIcons name="stethoscope" size={60} color="#00796B" style={styles.icon} />
      <Text style={styles.title}>{t('doctorDashboard')}</Text>
      
      <View style={styles.searchBarWrapper}>
        <View style={styles.searchContainer}>
          <MaterialCommunityIcons name="magnify" size={24} color="#555" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchPatientId')}
            value={patientId}
            onChangeText={setPatientId}
            onSubmitEditing={handleSearch}
          />
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>{t('search')}</Text>
        </TouchableOpacity>
      </View>

      {patientDetails ? (
        <ScrollView style={styles.conditionalContentContainer}>
          {/* Patient Details Section */}
          <View style={styles.detailsContainer}>
            <Text style={styles.detailsTitle}>{t('patientInformation')}</Text>
            <Text style={styles.detailsText}><Text style={styles.label}>{t('id')}:</Text> {patientDetails.id}</Text>
            <Text style={styles.detailsText}><Text style={styles.label}>{t('name')}:</Text> {patientDetails.fullName}</Text>
            <Text style={styles.detailsText}><Text style={styles.label}>{t('age')}:</Text> {patientDetails.age}</Text>
            <Text style={styles.detailsText}><Text style={styles.label}>{t('address')}:</Text> {patientDetails.address}</Text>
          </View>
          
          {/* Records History Section */}
          <View style={styles.recordsContainer}>
            <Text style={styles.recordsTitle}>{t('recordsHistory')}</Text>
            {patientDetails.records && patientDetails.records.length > 0 ? (
              patientDetails.records.map((record, index) => (
                <View key={index} style={styles.recordCard}>
                  <Image source={{ uri: record.imageUrl }} style={styles.recordImage} />
                  <View style={styles.recordContent}>
                    <Text style={styles.recordDescription}>{record.description}</Text>
                    <Text style={styles.recordDate}>
                      {new Date(record.timestamp).toLocaleString()}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.noRecordsText}>{t('noRecordsAvailable')}</Text>
            )}
          </View>

          {/* Upload Form Section */}
          <View style={styles.uploadForm}>
            <Text style={styles.formTitle}>{t('uploadNewRecord')}</Text>
            <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
              <MaterialCommunityIcons name="image-plus" size={24} color="#fff" />
              <Text style={styles.imagePickerButtonText}>
                {selectedImageUri ? t('imageSelected') : t('selectImage')}
              </Text>
            </TouchableOpacity>
            {selectedImageUri && (
              <Image source={{ uri: selectedImageUri }} style={styles.previewImage} />
            )}
            <TextInput
              style={styles.input}
              placeholder={t('enterDescription')}
              multiline
              value={description}
              onChangeText={setDescription}
            />
            <TouchableOpacity style={styles.uploadButton} onPress={handleUpload}>
              <MaterialCommunityIcons name="upload" size={24} color="#fff" />
              <Text style={styles.uploadButtonText}>{t('upload')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataText}>{t('noDataText')}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#E0F7FA',
    padding: 25,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#00796B',
  },
  icon: {
    marginBottom: 10,
    marginTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00796B',
    marginBottom: 25,
  },
  searchBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 50,
    paddingHorizontal: 15,
    height: 50,
    marginRight: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: '#00796B',
    height: 50,
    paddingHorizontal: 25,
    borderRadius: 50,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  searchButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  conditionalContentContainer: {
    width: '100%',
    flex: 1,
  },
  detailsContainer: {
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
  detailsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#00796B',
    marginBottom: 15,
  },
  detailsText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
  },
  label: {
    fontWeight: 'bold',
    color: '#004D40',
  },
  uploadForm: {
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
  noDataContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noDataText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  recordsContainer: {
    width: '100%', backgroundColor: '#fff', borderRadius: 15, padding: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1,
    shadowRadius: 3.84, elevation: 5, marginBottom: 20,
  },
  recordsTitle: { fontSize: 20, fontWeight: 'bold', color: '#00796B', marginBottom: 15 },
  recordCard: { flexDirection: 'row', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 10 },
  recordImage: { width: 60, height: 60, borderRadius: 10, marginRight: 15 },
  recordContent: { flex: 1 },
  recordDescription: { fontSize: 16, color: '#333', marginBottom: 5 },
  recordDate: { fontSize: 12, color: '#666' },
  noRecordsText: { fontSize: 14, color: '#999', textAlign: 'center' },
});