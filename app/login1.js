
// File: login1.js

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { db } from '../lib/firebaseConfig';
import i18n from './translations';

export default function DoctorLoginScreen() {
  const [doctorId, setDoctorId] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!doctorId || !password) {
      Alert.alert(i18n.t('loginFailed'), i18n.t('enterDetails'));
      return;
    }

    try {
      const docRef = doc(db, 'doctors', doctorId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const doctorData = docSnap.data();

        if (doctorData.password === password) {
          Alert.alert(i18n.t('loginSuccess'), i18n.t('navigatingToDashboard'));
          router.replace({
            pathname: '/doctor-dashboard',
            params: { doctorId: doctorId, role: 'doctor' },
          });
        } else {
          Alert.alert(i18n.t('loginFailed'), i18n.t('invalidPassword'));
        }
      } else {
        // If the doctor document does NOT exist, create it. This is the missing piece.
        await setDoc(docRef, {
          doctorId: doctorId,
          password: password,
          role: 'doctor',
          createdAt: new Date(),
        });
        Alert.alert(i18n.t('loginSuccess'), 'New doctor account created and logging you in!');
        router.replace({
          pathname: '/doctor-dashboard',
          params: { doctorId: doctorId, role: 'doctor' },
        });
      }
    } catch (error) {
      console.error("Error during doctor login:", error);
      Alert.alert(i18n.t('loginFailed'), error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        <MaterialCommunityIcons name="stethoscope" size={70} color="#00796B" style={styles.icon} />
        <Text style={styles.title}>{i18n.t('doctorLogin')}</Text>
        
        <View style={styles.formContainer}>
          <Text style={styles.label}>{i18n.t('enterDoctorId')}</Text>
          <TextInput
            style={styles.input}
            placeholder={i18n.t('enterDoctorId')}
            value={doctorId}
            onChangeText={setDoctorId}
          />
          <Text style={styles.label}>{i18n.t('password')}</Text>
          <TextInput
            style={styles.input}
            placeholder={i18n.t('password')}
            secureTextEntry={true}
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>{i18n.t('login')}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>{i18n.t('goBack')}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E0F7FA',
    padding: 25,
  },
  icon: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#00796B',
  },
  formContainer: {
    width: '80%',
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#00796B',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    height: 50,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    width: '80%',
    height: 60,
    backgroundColor: '#00796B',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  backText: {
    marginTop: 20,
    color: '#00796B',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});