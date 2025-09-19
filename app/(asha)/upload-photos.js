// File: app/(asha)/upload-photos.js

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView, Image, ActivityIndicator } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';

import { useTranslation } from 'react-i18next';
import { collection, getDocs, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../lib/firebaseConfig'; // <-- Import db and storage

export default function UploadPhotosScreen() { // <-- Renamed to match routing
  const [patients, setPatients] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [uploading, setUploading] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    (async () => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t('permissionDenied'), t('cameraRollPermissionNeeded'));
      }
    })();
    // Fetch patients from Firestore
    const fetchPatients = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'migrants'));
        const patientList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          name: doc.data().fullName,
        }));
        setPatients(patientList);
      } catch (error) {
        console.error('Error fetching patients:', error);
        Alert.alert(t('error'), t('failedToFetchPatients'));
      }
    };
    fetchPatients();
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const uploadImageToFirebase = async (uri) => {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, `records/${selectedPatientId}/${Date.now()}`);

    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  };

  const handleUpload = async () => {
    if (!selectedPatientId || !description || !imageUri) {
      Alert.alert(t('error'), t('pleaseFillAllFields'));
      return;
    }

    setUploading(true);

    try {
      // 1. Upload the image to Firebase Storage
      const imageUrl = await uploadImageToFirebase(imageUri);

      // 2. Create the new record object
      const newRecord = {
        description,
        imageUrl,
        timestamp: new Date().toISOString(),
      };

      // 3. Update the patient's document in Firestore
      const patientDocRef = doc(db, 'migrants', selectedPatientId);
      await updateDoc(patientDocRef, {
        records: arrayUnion(newRecord),
      });

      Alert.alert(t('success'), t('recordUploadedSuccessfully'));
      
      setSelectedPatientId('');
      setDescription('');
      setImageUri(null);
    } catch (error) {
      console.error('Error uploading record:', error);
      Alert.alert(t('error'), t('failedToUploadRecord'));
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {uploading ? (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#00796B" />
          <Text style={styles.loadingText}>{t('uploading')}</Text>
        </View>
      ) : null}

      <MaterialCommunityIcons name="cloud-upload" size={70} color="#00796B" style={styles.icon} />
      <Text style={styles.title}>{t('uploadPatientRecord')}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>{t('selectPatient')}</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={selectedPatientId}
            style={styles.picker}
            onValueChange={itemValue => setSelectedPatientId(itemValue)}
          >
            <Picker.Item label={t('selectPatient')} value="" />
            {patients.map(p => (
              <Picker.Item key={p.id} label={p.name} value={p.id} />
            ))}
          </Picker>
        </View>

        <Text style={styles.label}>{t('uploadImage')}</Text>
        <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
          <MaterialCommunityIcons name="image-plus" size={30} color="#fff" />
          <Text style={styles.imageButtonText}>{t('selectImage')}</Text>
        </TouchableOpacity>
        {imageUri && <Image source={{ uri: imageUri }} style={styles.imagePreview} />}
        
        <Text style={styles.label}>{t('recordDetails')}</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          placeholder={t('enterRecordDescription')}
          multiline
          numberOfLines={4}
          value={description}
          onChangeText={setDescription}
        />

        <TouchableOpacity style={styles.button} onPress={handleUpload} disabled={uploading}>
          <Text style={styles.buttonText}>{t('uploadRecord')}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#E0F7FA',
    alignItems: 'center',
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
    marginBottom: 20,
    marginTop: 50,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#004D40',
    marginBottom: 20,
  },
  card: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#00796B',
    marginBottom: 5,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: '#F9F9F9',
  },
  picker: {
    height: 50,
  },
  imageButton: {
    backgroundColor: '#00796B',
    padding: 15,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  imageButtonText: {
    color: '#fff',
    marginLeft: 10,
    fontSize: 16,
    fontWeight: 'bold',
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 15,
  },
  input: {
    width: '100%',
    padding: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: '#F9F9F9',
    fontSize: 16,
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#00796B',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});