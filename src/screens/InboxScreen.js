import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  StatusBar,
  SafeAreaView,
  Platform
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { CURRENT_USER } from './auth';

const API_URL = 'https://adfeijoo.pythonanywhere.com/api';

const THEME = {
  background: '#050505',
  card: '#121212',
  primary: '#8A2BE2',
  accent: '#ffee70ff',
  text: '#ffffff',
  textDim: '#888888',
  inputBg: '#1E1E1E'
};

export default function InboxScreen({ navigation }) {
  const [items, setItems] = useState([]);

  useFocusEffect(
    useCallback(() => {
      fetchInbox();
    }, [])
  );

  const fetchInbox = async () => {
    try {
      const res = await axios.get(`${API_URL}/inbox/`, {
        auth: CURRENT_USER
      });
      setItems(res.data);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo cargar el inbox');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <Ionicons name="gift" size={24} color={THEME.accent} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.title}>
          <Text style={styles.username}>
            {item.from_user.username}
          </Text> te recomienda:
        </Text>

        <Text style={styles.mediaTitle}>{item.media_title}</Text>

        {item.message ? (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>"{item.message}"</Text>
          </View>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={THEME.background} />

        <Text style={styles.header}>Buzón de Entrada</Text>

        <FlatList
          data={items}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons name="file-tray-outline" size={50} color={THEME.textDim} />
              </View>
              <Text style={styles.emptyTitle}>Todo está tranquilo</Text>
              <Text style={styles.empty}>
                No tienes recomendaciones nuevas por ahora.
              </Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background,
    paddingHorizontal: 20,
  },

  header: {
    color: THEME.text,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 25,
    marginTop: Platform.OS === 'android' ? 20 : 10,
    letterSpacing: 0.5,
  },

  listContent: {
    paddingBottom: Platform.OS === 'android' ? 40 : 20,
  },

  card: {
    flexDirection: 'row',
    backgroundColor: THEME.card,
    padding: 18,
    borderRadius: 16,
    marginBottom: 15,
    gap: 15,
    borderWidth: 1,
    borderColor: '#222',
    elevation: 3,
  },

  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1a0b2e',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.primary,
  },

  title: {
    color: THEME.textDim,
    fontSize: 14,
    marginBottom: 6,
  },

  username: {
    fontWeight: 'bold',
    color: THEME.accent,
    fontSize: 15,
  },

  mediaTitle: {
    color: THEME.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },

  messageBox: {
    backgroundColor: '#0a0a0a',
    padding: 12,
    borderRadius: 12,
    marginTop: 5,
    borderLeftWidth: 3,
    borderLeftColor: THEME.primary,
  },

  messageText: {
    color: '#ccc',
    fontStyle: 'italic',
    fontSize: 14,
    lineHeight: 20,
  },

  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
    opacity: 0.8,
  },

  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#222',
  },

  emptyTitle: {
    color: THEME.text,
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  empty: {
    color: THEME.textDim,
    textAlign: 'center',
    fontSize: 15,
    paddingHorizontal: 40,
  },
});