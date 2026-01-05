import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  SafeAreaView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { useFocusEffect } from '@react-navigation/native';
import { CURRENT_USER, logout } from './auth';

const API_URL = 'https://adfeijoo.pythonanywhere.com/api';

const THEME = {
  background: '#050505',
  card: '#121212',
  primary: '#8A2BE2',
  accent: '#ffee70ff',
  text: '#ffffff',
  textDim: '#888888',
  danger: '#ff4444'
};

export default function ProfileScreen({ navigation }) {
  const [stats, setStats] = useState({
    username: 'Cargando...',
    movies: 0,
    series: 0,
    completed: 0,
    watching: 0,
    pending: 0,
    dropped: 0
  });

  useFocusEffect(
    useCallback(() => {
      fetchProfileData();
    }, [])
  );

  const fetchProfileData = async () => {
    try {
      const res = await axios.get(`${API_URL}/profile/`, {
        auth: CURRENT_USER,
      });
      setStats(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleLogout = () => {
    logout();
    navigation.replace('Login');
  };

  const StatusRow = ({ icon, label, count, color }) => (
    <View style={styles.statusRow}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Ionicons name={icon} size={20} color={color || THEME.textDim} />
        <Text style={styles.statusLabel}>{label}</Text>
      </View>
      <Text style={styles.statusCount}>{count}</Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={THEME.background} />

        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <View style={styles.avatarContainer}>
              <Ionicons name="person" size={60} color={THEME.accent} />
            </View>
            <Text style={styles.username}>{stats.username}</Text>
            <Text style={styles.userTag}>Cineasta Aficionado</Text>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{stats.movies}</Text>
              <Text style={styles.statLabel}>Películas</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{stats.series}</Text>
              <Text style={styles.statLabel}>Series</Text>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Estadísticas</Text>
            
            <StatusRow 
              icon="checkmark-circle" 
              label="Completados" 
              count={stats.completed} 
              color="#4caf50" 
            />
            <StatusRow 
              icon="play-circle" 
              label="Viendo ahora" 
              count={stats.watching} 
              color={THEME.primary} 
            />
            <StatusRow 
              icon="time" 
              label="Pendientes" 
              count={stats.pending} 
              color={THEME.accent} 
            />
            <StatusRow 
              icon="close-circle" 
              label="Abandonados" 
              count={stats.dropped} 
              color={THEME.danger} 
            />
          </View>

          <TouchableOpacity
            style={styles.optionBtn}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Inbox')}
          >
            <View style={styles.optionLeft}>
              <View style={styles.iconBox}>
                <Ionicons name="mail" size={20} color={THEME.primary} />
              </View>
              <Text style={styles.optionText}>Mensajes (Inbox)</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={THEME.textDim} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.logoutBtn}
            activeOpacity={0.8}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color={THEME.danger} />
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
  },

  scroll: {
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 20 : 10,
    paddingBottom: Platform.OS === 'android' ? 50 : 30,
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1a0b2e',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: THEME.accent,
    marginBottom: 15,
    elevation: 5,
  },

  username: {
    color: THEME.text,
    fontSize: 24,
    fontWeight: 'bold',
    textTransform: 'capitalize',
    letterSpacing: 0.5,
  },

  userTag: {
    color: THEME.textDim,
    fontSize: 14,
    marginTop: 5,
  },

  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
    gap: 15,
  },

  statBox: {
    flex: 1,
    backgroundColor: THEME.card,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },

  statNumber: {
    color: THEME.primary,
    fontSize: 28,
    fontWeight: 'bold',
  },

  statLabel: {
    color: THEME.textDim,
    marginTop: 5,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  sectionCard: {
    backgroundColor: THEME.card,
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
  },

  sectionTitle: {
    color: THEME.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },

  statusLabel: {
    color: THEME.text,
    fontSize: 16,
  },

  statusCount: {
    color: THEME.text,
    fontWeight: 'bold',
    fontSize: 16,
  },

  optionBtn: {
    backgroundColor: THEME.card,
    padding: 15,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#333',
  },

  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },

  iconBox: {
    width: 35,
    height: 35,
    borderRadius: 10,
    backgroundColor: '#1a0b2e',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.primary,
  },

  optionText: {
    color: THEME.text,
    fontSize: 16,
    fontWeight: '600',
  },

  logoutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
    gap: 10,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 12,
  },

  logoutText: {
    color: THEME.danger,
    fontSize: 16,
    fontWeight: 'bold',
  },
});