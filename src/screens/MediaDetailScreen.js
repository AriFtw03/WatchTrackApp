import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  Image,
  ScrollView,
  SafeAreaView,
  StatusBar,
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
  danger: '#ff4444',
  inputBg: '#1E1E1E'
};

export default function MediaDetailScreen({ route, navigation }) {
  const { id } = route.params;

  const [media, setMedia] = useState(null);
  const [rating, setRating] = useState('');
  const [status, setStatus] = useState('');
  const [season, setSeason] = useState('');
  const [episode, setEpisode] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchDetail();
  }, []);

  const fetchDetail = async () => {
    try {
      const res = await axios.get(`${API_URL}/media/${id}/`, {
        auth: CURRENT_USER
      });

      setMedia(res.data);
      setRating(res.data.rating?.toString() || '');
      setStatus(res.data.status);
      setSeason(res.data.current_season?.toString() || '');
      setEpisode(res.data.current_episode?.toString() || '');
      setNotes(res.data.notes || '');
    } catch {
      Alert.alert('Error', 'No se pudo cargar');
    }
  };

  const handleSave = async () => {
    try {
      await axios.patch(
        `${API_URL}/media/${id}/`,
        {
          status,
          rating: rating ? parseInt(rating, 10) : null,
          current_season:
            media.media_type === 'series' && season
              ? parseInt(season, 10)
              : null,
          current_episode:
            media.media_type === 'series' && episode
              ? parseInt(episode, 10)
              : null,
          notes,
        },
        {
          auth: CURRENT_USER,
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      Alert.alert('Guardado', 'Cambios guardados');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar');
    }
  };

  const handleDelete = async () => {
    Alert.alert('Eliminar', '¿Seguro que deseas eliminar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: async () => {
          try {
            await axios.delete(`${API_URL}/media/${id}/`, {
              auth: CURRENT_USER,
            });
            navigation.goBack();
          } catch {
            Alert.alert('Error', 'No se pudo eliminar');
          }
        },
      },
    ]);
  };

  if (!media) return null;

  const posterUri = media.poster
    ? media.poster.startsWith('http')
      ? media.poster
      : `https://adfeijoo.pythonanywhere.com${media.poster}`
    : null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.background} />
      
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={26} color={THEME.text} />
          </TouchableOpacity>

          <TouchableOpacity onPress={handleDelete} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={24} color={THEME.danger} />
          </TouchableOpacity>
        </View>

        {posterUri && (
          <View style={styles.posterBox}>
            <Image
              source={{ uri: posterUri }}
              style={styles.poster}
              resizeMode="cover"
            />
          </View>
        )}

        <Text style={styles.title}>{media.title}</Text>

        <Text style={styles.label}>Estado</Text>
        <View style={styles.statusRow}>
          {[
            { label: 'Pendiente', value: 'pending' },
            { label: 'Viendo', value: 'watching' },
            { label: 'Completado', value: 'completed' },
            { label: 'Abandonado', value: 'dropped' },
          ].map(s => (
            <TouchableOpacity
              key={s.value}
              style={[
                styles.statusBtn,
                status === s.value && styles.statusActive,
              ]}
              onPress={() => setStatus(s.value)}
            >
              <Text style={[
                styles.statusText,
                status === s.value && styles.statusTextActive
              ]}>
                {s.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Rating (1-10)</Text>
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={24} color={THEME.accent} style={styles.ratingIcon} />
          <TextInput
            style={[styles.input, styles.ratingInput]}
            keyboardType="numeric"
            value={rating}
            onChangeText={setRating}
            placeholder="Ej: 8"
            placeholderTextColor={THEME.textDim}
          />
        </View>

        {media.media_type === 'series' && (
          <View style={[styles.row, { marginTop: 20 }]}>
            <View style={styles.half}>
              <Text style={styles.label}>Temporada</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 1"
                keyboardType="numeric"
                value={season}
                onChangeText={setSeason}
              />
            </View>
            <View style={styles.half}>
              <Text style={styles.label}>Episodio</Text>
              <TextInput
                style={styles.input}
                placeholder="Ej: 1"
                keyboardType="numeric"
                value={episode}
                onChangeText={setEpisode}
              />
            </View>
          </View>
        )}

        <Text style={styles.label}>Notas</Text>
        <TextInput
          style={[styles.input, styles.notes]}
          multiline
          placeholder="Qué te gustó, escenas, detalles…"
          placeholderTextColor={THEME.textDim}
          value={notes}
          onChangeText={setNotes}
        />

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Guardar cambios</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.recommendBtn}
          onPress={() => navigation.navigate('Recommend', { media })}
        >
          <Ionicons name="share-social" size={20} color={THEME.accent} style={{marginRight: 10}} />
          <Text style={styles.recommendBtnText}>Recomendar</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 10 : 0,
    paddingBottom: Platform.OS === 'android' ? 60 : 40,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: Platform.OS === 'android' ? 10 : 0,
  },

  iconBtn: {
    padding: 5,
  },

  posterBox: {
    backgroundColor: THEME.card,
    borderRadius: 20,
    padding: 5,
    marginBottom: 20,
    elevation: 5,
  },

  poster: {
    width: '100%',
    height: 300,
    borderRadius: 15,
  },

  title: {
    color: THEME.text,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    letterSpacing: 0.5,
  },

  label: {
    color: THEME.textDim,
    fontSize: 14,
    marginTop: 15,
    marginBottom: 8,
    fontWeight: '600',
  },

  input: {
    backgroundColor: THEME.inputBg,
    color: THEME.text,
    padding: 15,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#333',
  },

  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  ratingIcon: {
    position: 'absolute',
    left: 15,
    zIndex: 1,
  },

  ratingInput: {
    flex: 1,
    paddingLeft: 50,
    color: THEME.accent,
    fontWeight: 'bold',
    fontSize: 18,
  },

  notes: {
    height: 120,
    textAlignVertical: 'top',
    paddingTop: 15,
  },

  row: {
    flexDirection: 'row',
    gap: 15,
  },

  half: {
    flex: 1,
  },

  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 10,
  },

  statusBtn: {
    backgroundColor: THEME.card,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333',
  },

  statusActive: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primary,
  },

  statusText: {
    color: THEME.textDim,
    fontSize: 14,
    fontWeight: '500',
  },

  statusTextActive: {
    color: '#ffffff',
    fontWeight: 'bold',
  },

  saveBtn: {
    backgroundColor: THEME.primary,
    padding: 18,
    borderRadius: 15,
    marginTop: 30,
    alignItems: 'center',
    elevation: 5,
  },

  saveBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },

  recommendBtn: {
    backgroundColor: 'transparent',
    padding: 18,
    borderRadius: 15,
    marginTop: 15,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: THEME.accent,
    marginBottom: Platform.OS === 'android' ? 20 : 0,
  },

  recommendBtnText: {
    color: THEME.accent,
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },
});