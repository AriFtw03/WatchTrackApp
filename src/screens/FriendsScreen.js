import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  StatusBar,
  SafeAreaView,
  Platform
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { CURRENT_USER } from './auth';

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

export default function FriendsScreen({ navigation }) {
  const [friends, setFriends] = useState([]);
  const [username, setUsername] = useState('');

  useEffect(() => {
    fetchFriends();
  }, []);

  const fetchFriends = async () => {
    try {
      const res = await axios.get(`${API_URL}/friends/`, {
        auth: CURRENT_USER,
      });
      setFriends(res.data);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudieron cargar los amigos.');
    }
  };

  const addFriend = async () => {
    if (!username.trim()) return;

    try {
      await axios.post(
        `${API_URL}/friends/add/`,
        { username },
        { auth: CURRENT_USER }
      );

      setUsername('');
      fetchFriends();
      Alert.alert('Éxito', 'Amigo agregado');
    } catch (err) {
      console.error(err);
      Alert.alert(
        'Error',
        err.response?.data?.error || 'No se pudo agregar'
      );
    }
  };

  const deleteFriend = async (friendshipId) => {
    Alert.alert(
      "Eliminar",
      "¿Estás segura de eliminar a este amigo?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${API_URL}/friends/delete/${friendshipId}/`, {
                auth: CURRENT_USER,
              });
              fetchFriends();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={THEME.background} />
        
        <Text style={styles.title}>Mis Amigos</Text>

        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            placeholder="Username del amigo..."
            placeholderTextColor={THEME.textDim}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <TouchableOpacity style={styles.addBtn} onPress={addFriend}>
            <Ionicons name="person-add" size={22} color={THEME.accent} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={friends}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('Chat', { 
                friend: {
                    id: item.friend,
                    username: item.username 
                }
              })}
            >
              <View style={styles.friendInfo}>
                <View style={styles.iconCircle}>
                  <Ionicons name="person" size={24} color={THEME.primary} />
                </View>
                <Text style={styles.name}>{item.username}</Text>
              </View>

              <TouchableOpacity onPress={() => deleteFriend(item.id)}>
                <Ionicons name="trash-outline" size={24} color={THEME.danger} />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              No tienes amigos agregados aún.
            </Text>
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

  title: {
    color: THEME.text,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: Platform.OS === 'android' ? 20 : 10,
  },

  addRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 25,
  },

  input: {
    flex: 1,
    backgroundColor: THEME.card,
    color: THEME.text,
    padding: 15,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
  },

  addBtn: {
    backgroundColor: THEME.primary,
    padding: 15,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.accent,
  },

  listContainer: {
    paddingBottom: Platform.OS === 'android' ? 40 : 20,
  },

  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: THEME.card,
    padding: 15,
    borderRadius: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },

  friendInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },

  iconCircle: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#1a0b2e',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.primary,
  },

  name: {
    color: THEME.text,
    fontSize: 18,
    fontWeight: 'bold',
  },

  emptyText: {
    color: THEME.textDim,
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
});