import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  SafeAreaView
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { setCredential } from './auth';

const API_URL = 'https://adfeijoo.pythonanywhere.com/api';

const THEME = {
  background: '#050505',
  card: '#121212',
  primary: '#8A2BE2',
  accent: '#ffee70ff',
  text: '#ffffff',
  textDim: '#888888'
};

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const handleAuth = async () => {
    if (!username || !password) return Alert.alert('Error', 'Faltan datos');
    
    setLoading(true);
    
    try {
      if (isRegistering) {
        await axios.post(`${API_URL}/register/`, { username, password });
        Alert.alert('Bienvenido', 'Usuario creado exitosamente.');
        setCredential(username, password);
        navigation.replace('Home');
        
      } else {
        await axios.get(`${API_URL}/profile/`, { auth: { username, password } });
        setCredential(username, password);
        navigation.replace('Home'); 
      }
      
    } catch (error) {
      console.log(error);
      const msg = isRegistering 
        ? (error.response?.data?.error || 'No se pudo crear el usuario')
        : 'Credenciales incorrectas';
      Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <StatusBar barStyle="light-content" backgroundColor={THEME.background} />
        
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons name={isRegistering ? "person-add" : "film"} size={60} color={THEME.accent} />
            </View>
            <Text style={styles.appName}>WatchTrack</Text>
            <Text style={styles.subtitle}>
              {isRegistering ? 'Únete a la comunidad' : 'Tu colección, tus amigos.'}
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Ionicons name="person" size={20} color={THEME.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Usuario"
                placeholderTextColor={THEME.textDim}
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed" size={20} color={THEME.primary} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Contraseña"
                placeholderTextColor={THEME.textDim}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity 
                style={styles.loginBtn} 
                onPress={handleAuth}
                activeOpacity={0.8}
                disabled={loading}
            >
              <Text style={styles.loginText}>
                {loading 
                  ? 'CARGANDO...' 
                  : (isRegistering ? 'CREAR CUENTA' : 'INICIAR SESIÓN')
                }
              </Text>
              {!loading && <Ionicons name="arrow-forward" size={20} color={THEME.accent} style={{marginLeft: 10}} />}
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.switchBtn} 
              onPress={() => setIsRegistering(!isRegistering)}
            >
              <Text style={styles.switchText}>
                {isRegistering 
                  ? '¿Ya tienes cuenta? Ingresa aquí' 
                  : '¿No tienes cuenta? Regístrate'}
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
    justifyContent: 'center',
  },

  content: {
    padding: 35,
  },

  header: {
    alignItems: 'center',
    marginBottom: 50,
  },

  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#1a0b2e',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 25,
    borderWidth: 3,
    borderColor: THEME.accent,
    elevation: 15,
  },

  appName: {
    color: THEME.accent,
    fontSize: 40,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  subtitle: {
    color: THEME.textDim,
    fontSize: 16,
    marginTop: 8,
    fontStyle: 'italic',
  },

  form: {
    width: '100%',
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.card,
    borderRadius: 15,
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
  },

  inputIcon: {
    marginRight: 15,
    opacity: 0.8,
  },

  input: {
    flex: 1,
    color: THEME.text,
    fontSize: 16,
  },

  loginBtn: {
    backgroundColor: THEME.primary,
    padding: 20,
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    borderWidth: 2,
    borderColor: THEME.accent,
    elevation: 5,
  },

  loginText: {
    color: THEME.accent,
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  switchBtn: {
    marginTop: 25,
    alignItems: 'center',
  },

  switchText: {
    color: THEME.textDim,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
});