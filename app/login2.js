import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { db } from '../lib/firebaseConfig';

export default function AshaWorkerLogin() {
  const [ashaWorkerId, setAshaWorkerId] = useState('');
  const [password, setPassword] = useState('');
  const { t } = useTranslation();

  const handleLogin = async () => { 
    if (!ashaWorkerId || !password) {
      Alert.alert(t('loginFailed'), t('enterDetails'));
      return;
    }

    try {
      const docRef = doc(db, 'ashaworkers', ashaWorkerId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const workerData = docSnap.data();

        if (workerData.password === password) {
          Alert.alert(t('loginSuccess'), t('navigatingToDashboard'));
          router.replace({
            pathname: '/dashboard', 
            params: { ashaWorkerId: ashaWorkerId, role: 'ashaworker' },
          });
        } else {
          Alert.alert(t('loginFailed'), t('invalidPassword'));
        }
      } else {
        await setDoc(docRef, {
          ashaWorkerId: ashaWorkerId,
          password: password,
          role: 'ashaworker',
          createdAt: new Date(),
        });
        Alert.alert(t('loginSuccess'), 'New ASHA worker account created and logging you in!');
        router.replace({
          pathname: '/dashboard', 
          params: { ashaWorkerId: ashaWorkerId, role: 'ashaworker' },
        });
      }
    } catch (error) {
      console.error("Error during ASHA worker login:", error);
      Alert.alert(t('loginFailed'), error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.container}>
        <MaterialCommunityIcons name="account-group" size={70} color="#00796B" style={styles.icon} />
        <Text style={styles.title}>{t('AshaWorkerLogin')}</Text>

        <TextInput
          style={styles.input}
          placeholder={t('Enter AshaId')}
          placeholderTextColor="#666"
          value={ashaWorkerId}
          onChangeText={setAshaWorkerId}
          keyboardType="numeric"
        />

        <TextInput
          style={styles.input}
          placeholder={t('password')}
          placeholderTextColor="#666"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>{t('login')}</Text>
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
    padding: 20,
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
  input: {
    width: '90%',
    padding: 15,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    marginBottom: 15,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  button: {
    width: '90%',
    padding: 15,
    backgroundColor: '#00796B',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});