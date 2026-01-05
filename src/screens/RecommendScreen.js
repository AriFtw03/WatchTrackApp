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
  inputBg: '#1E1E1E'
};

export default function RecommendScreen({ route, navigation }) {
  const { media } = route.params;
  const [friends, setFriends] = useState([]);
  const [message, setMessage] = useState('');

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
      Alert.alert('Error', 'No se pudieron cargar los amigos');
    }
  };

  const sendRecommendation = async (friendUserObject) => {
    try {
      await axios.post(
        `${API_URL}/recommend/`,
        {
          to_user: friendUserObject,
          media: media.id,
          message,
        },
        { auth: CURRENT_USER }
      );

      Alert.alert('Enviado', `Recomendación enviada con éxito.`);
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'No se pudo enviar la recomendación');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={THEME.background} />
        
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={26} color={THEME.text} />
          </TouchableOpacity>
          <Text style={styles.header}>Recomendar</Text>
        </View>

        <Text style={styles.mediaTitle}>"{media.title}"</Text>

        <TextInput
          style={styles.input}
          placeholder="Escribe un mensaje..."
          placeholderTextColor={THEME.textDim}
          value={message}
          onChangeText={setMessage}
          multiline
        />

        <Text style={styles.sectionTitle}>Selecciona un amigo:</Text>

        <FlatList
          data={friends}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.7}
              onPress={() => sendRecommendation(item.friend)}
            >
              <View style={styles.row}>
                <View style={styles.iconCircle}>
                  <Ionicons name="person" size={24} color={THEME.primary} />
                </View>
                <Text style={styles.name}>{item.username}</Text>
              </View>
              <View style={styles.sendIconBox}>
                <Ionicons name="send" size={18} color={THEME.accent} />
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={60} color={THEME.textDim} />
              <Text style={styles.emptyText}>
                No tienes amigos agregados aún.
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

  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: Platform.OS === 'android' ? 20 : 10,
  },

  backBtn: {
    marginRight: 15,
  },

  header: {
    color: THEME.text,
    fontSize: 28,
    fontWeight: 'bold',
  },

  mediaTitle: {
    color: THEME.accent,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    fontStyle: 'italic',
    paddingHorizontal: 5,
  },

  input: {
    backgroundColor: THEME.inputBg,
    color: THEME.text,
    padding: 15,
    borderRadius: 12,
    marginBottom: 25,
    minHeight: 100,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#333',
    fontSize: 16,
  },

  sectionTitle: {
    color: THEME.textDim,
    marginBottom: 15,
    fontSize: 16,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  listContent: {
    paddingBottom: Platform.OS === 'android' ? 40 : 20,
  },

  card: {
    backgroundColor: THEME.card,
    padding: 15,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#222',
  },

  row: {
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

  sendIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1a0b2e',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },

  emptyContainer: {
    alignItems: 'center',
    marginTop: 50,
    opacity: 0.7,
  },

  emptyText: {
    color: THEME.textDim,
    textAlign: 'center',
    marginTop: 15,
    fontSize: 16,
  },
});