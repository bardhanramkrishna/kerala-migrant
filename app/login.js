// File: migrant-login.js

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { useState } from 'react';
import { useTranslation } from 'react-i18next'; // <-- Use the hook
import {
  Alert, Image,
  KeyboardAvoidingView, Platform,
  StyleSheet,
  Text, TextInput, TouchableOpacity,
  View
} from 'react-native';
import { db } from '../lib/firebaseConfig'; // <-- Corrected path to Firebase config

export default function MigrantLoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const { t } = useTranslation();

  const sendOtp = async () => {
    if (phoneNumber.length !== 10) {
      Alert.alert(t('invalidPhoneNumber'), t('enterPhoneNumber'));
      return;
    }

    try {
      // ➡️ CRUCIAL LOGIC: Check if the migrant exists first
      const migrantDocRef = doc(db, 'users', phoneNumber);
      const migrantDocSnap = await getDoc(migrantDocRef);

      if (!migrantDocSnap.exists()) {
        Alert.alert(t('loginFailed'), t('migrantNotRegistered'));
        return; // Stop the process if the migrant is not in the database
      }
      
      const newOtp = '123456'; // Your hardcoded dummy OTP
      const otpDocRef = doc(db, 'otps', phoneNumber);
      await setDoc(otpDocRef, { otp: newOtp, createdAt: new Date() });
      
      setIsOtpSent(true);
      
      Alert.alert(t('otpSent'), `${t('yourOTP')} ${newOtp} (${t('mockOtp')})`);
    } catch (error) {
      console.error("Error sending OTP:", error);
      Alert.alert(t('error'), error.message);
    }
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) {
      Alert.alert(t('error'), t('invalidOtp'));
      return;
    }

    try {
      const otpDocRef = doc(db, 'otps', phoneNumber);
      const otpDocSnap = await getDoc(otpDocRef);

      if (otpDocSnap.exists()) {
        const storedOtp = otpDocSnap.data().otp;
        
        if (otp === storedOtp) {
          // ➡️ Remove the logic that creates a new user document here
          // The check is already done in the sendOtp function.
          
          await deleteDoc(otpDocRef);

          router.replace({
            pathname: '/migrant-dashboard', // Use a clear route name for the migrant dashboard
            params: { phoneNumber: phoneNumber },
          });

        } else {
          Alert.alert(t('error'), "Invalid OTP. Please try again.");
          setOtp('');
        }
      } else {
        Alert.alert(t('error'), "No OTP found. Please send a new one.");
        setOtp('');
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      Alert.alert(t('error'), error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        <Image 
          source={require('../assets/images/migrant.jpg')} 
          style={styles.heroImage} 
          resizeMode="contain"
        />
        
        <Text style={styles.title}>{t('migrantLogin')}</Text>
        <Text style={styles.subtitle}>{t('yourHealthOurPriority')}</Text>

        <View style={styles.card}>
          {!isOtpSent ? (
            <View style={styles.formContainer}>
              <Text style={styles.label}>{t('enterPhoneNumber')}</Text>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="cellphone" size={22} color="#00796B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder={t('enterPhoneNumber')}
                  keyboardType="phone-pad"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  maxLength={10}
                />
              </View>
              <TouchableOpacity style={styles.button} onPress={sendOtp}>
                <Text style={styles.buttonText}>{t('sendOTP')}</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.formContainer}>
              <Text style={styles.label}>{t('enterOTP')}</Text>
              <View style={styles.inputWrapper}>
                <MaterialCommunityIcons name="key-variant" size={22} color="#00796B" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder={t('enterOTP')}
                  keyboardType="number-pad"
                  value={otp}
                  onChangeText={setOtp}
                  maxLength={6}
                />
              </View>
              <TouchableOpacity style={styles.button} onPress={verifyOtp}>
                <Text style={styles.buttonText}>{t('verifyOTP')}</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>{t('goBack')}</Text>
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#00796B',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 15,
  },
  heroImage: {
    width: 200,
    height: 200,
    marginBottom: 40,
    borderRadius: 100,
  },
  card: {
    width: '90%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
    marginBottom: 50,
  },
  formContainer: {
    width: '100%',
  },
  label: {
    fontSize: 16,
    color: '#00796B',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
  },
  button: {
    width: '100%',
    height: 55,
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
    fontSize: 18,
    fontWeight: 'bold',
  },
  backText: {
    marginTop: 10,
    color: '#00796B',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});