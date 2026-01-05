import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  Image,
  StatusBar,
  SafeAreaView,
  Platform
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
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

export default function MediaScreen({ route, navigation }) {
  const { type } = route.params;
  const [items, setItems] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [rating, setRating] = useState('');
  const [season, setSeason] = useState('');
  const [episode, setEpisode] = useState('');
  const [status, setStatus] = useState('pending');
  const [platform, setPlatform] = useState('');
  const [poster, setPoster] = useState(null);

  useFocusEffect(
    useCallback(() => {
      fetchMedia();
    }, [])
  );

  const fetchMedia = async () => {
    try {
      const res = await axios.get(`${API_URL}/media/`, {
        auth: CURRENT_USER,
      });

      const filteredData = res.data.filter(
        item => item.media_type === type
      );

      setItems(filteredData);
      setFiltered(filteredData);
    } catch (err) {
      Alert.alert('Error', 'No se pudo cargar el contenido');
    }
  };

  useEffect(() => {
    let data = items;

    if (statusFilter !== 'all') {
      data = data.filter(i => i.status === statusFilter);
    }

    if (search) {
      data = data.filter(i =>
        i.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    setFiltered(data);
  }, [search, statusFilter, items]);

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permission.status !== 'granted') {
      Alert.alert(
        'Permiso requerido',
        'Necesitamos permiso para acceder a tus imágenes'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.length > 0) {
      setPoster({ uri: result.assets[0].uri });
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      return Alert.alert('Error', 'El título es obligatorio');
    }

    try {
      const formData = new FormData();

      formData.append('title', title);
      formData.append('media_type', type);
      formData.append('status', status);
      formData.append('platform', platform);

      if (status === 'completed') {
        formData.append('rating', rating || 0);
      }

      if (type === 'series' && status === 'watching') {
        formData.append('current_season', season || 1);
        formData.append('current_episode', episode || 1);
      }

      if (poster) {
        formData.append('poster', {
          uri: poster.uri,
          name: 'poster.jpg',
          type: 'image/jpeg',
        });
      }

      await axios.post(`${API_URL}/media/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        auth: CURRENT_USER,
      });

      setModalVisible(false);
      setTitle('');
      setRating('');
      setSeason('');
      setEpisode('');
      setPlatform('');
      setPoster(null);
      setStatus('pending');

      fetchMedia();
    } catch (err) {
      Alert.alert('Error', 'No se pudo guardar');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <View style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor={THEME.background} />

        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {type === 'movie' ? 'Películas' : 'Series'}
          </Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add" size={26} color="#000" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={THEME.textDim} style={{ marginRight: 10 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar..."
            placeholderTextColor={THEME.textDim}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <View style={styles.filters}>
          {[
            { label: 'Todos', value: 'all' },
            { label: 'Pendiente', value: 'pending' },
            { label: 'Viendo', value: 'watching' },
            { label: 'Listo', value: 'completed' },
            { label: 'Drop', value: 'dropped' },
          ].map(f => (
            <TouchableOpacity
              key={f.value}
              style={[
                styles.filterBtn,
                statusFilter === f.value && styles.filterActive,
              ]}
              onPress={() => setStatusFilter(f.value)}
            >
              <Text style={[
                styles.filterText,
                statusFilter === f.value && { color: '#000', fontWeight: 'bold' }
              ]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <FlatList
          data={filtered}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate('Detail', { id: item.id })
              }
            >
              {item.poster ? (
                <Image
                  source={{
                    uri: item.poster.startsWith('http')
                      ? item.poster
                      : `https://adfeijoo.pythonanywhere.com${item.poster}`,
                  }}
                  style={styles.poster}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.posterPlaceholder}>
                  <Ionicons
                    name={type === 'movie' ? 'film' : 'tv'}
                    size={40}
                    color={THEME.primary}
                  />
                </View>
              )}

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={14} color={THEME.accent} />
                  <Text style={styles.ratingText}>
                    {item.rating ?? '-'}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />

        <Modal visible={modalVisible} transparent animationType="fade">
          <View style={styles.modalBg}>
            <View style={styles.modal}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Agregar Contenido</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close-circle" size={28} color={THEME.textDim} />
                </TouchableOpacity>
              </View>

              <TextInput
                style={styles.input}
                placeholder="Título"
                placeholderTextColor={THEME.textDim}
                value={title}
                onChangeText={setTitle}
              />

              <TextInput
                style={styles.input}
                placeholder="Plataforma (Netflix, HBO...)"
                placeholderTextColor={THEME.textDim}
                value={platform}
                onChangeText={setPlatform}
              />

              <TouchableOpacity onPress={pickImage} activeOpacity={0.8}
                style={styles.imagePickerBtn}
              >
                <Ionicons name="image" size={20} color={THEME.primary} style={{ marginRight: 10 }} />
                <Text style={{ color: THEME.text }}>
                  {poster ? 'Imagen seleccionada' : 'Seleccionar Póster'}
                </Text>
              </TouchableOpacity>

              <Text style={styles.label}>Estado:</Text>
              <View style={styles.statusRow}>
                {['pending', 'watching', 'completed', 'dropped'].map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.statusBtn,
                      status === s && styles.statusActive,
                    ]}
                    onPress={() => setStatus(s)}
                  >
                    <Text style={[
                      styles.statusText,
                      status === s && { color: '#000', fontWeight: 'bold' }
                    ]}>
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {type === 'series' && status === 'watching' && (
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Temporada"
                    placeholderTextColor={THEME.textDim}
                    keyboardType="numeric"
                    value={season}
                    onChangeText={setSeason}
                  />
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Episodio"
                    placeholderTextColor={THEME.textDim}
                    keyboardType="numeric"
                    value={episode}
                    onChangeText={setEpisode}
                  />
                </View>
              )}

              {status === 'completed' && (
                <View style={styles.ratingInputContainer}>
                  <Ionicons name="star" size={20} color={THEME.accent} style={{ marginRight: 10 }} />
                  <TextInput
                    style={[styles.input, { flex: 1, marginBottom: 0 }]}
                    placeholder="Rating (1–10)"
                    placeholderTextColor={THEME.textDim}
                    keyboardType="numeric"
                    value={rating}
                    onChangeText={setRating}
                  />
                </View>
              )}

              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>GUARDAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: Platform.OS === 'android' ? 20 : 10,
  },

  headerTitle: {
    color: THEME.text,
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  addBtn: {
    backgroundColor: THEME.accent,
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.inputBg,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },

  searchInput: {
    flex: 1,
    color: THEME.text,
    paddingVertical: 12,
    fontSize: 16,
  },

  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },

  filterBtn: {
    backgroundColor: THEME.card,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333',
  },

  filterActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },

  filterText: {
    color: THEME.textDim,
    fontSize: 12,
    fontWeight: '600',
  },

  listContent: {
    paddingBottom: Platform.OS === 'android' ? 80 : 20,
  },

  card: {
    width: '48%',
    backgroundColor: THEME.card,
    marginBottom: 15,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#222',
    elevation: 4,
  },

  poster: {
    width: '100%',
    height: 220,
  },

  posterPlaceholder: {
    width: '100%',
    height: 220,
    backgroundColor: '#1a0b2e',
    justifyContent: 'center',
    alignItems: 'center',
  },

  cardContent: {
    padding: 10,
  },

  cardTitle: {
    color: THEME.text,
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 5,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  ratingText: {
    color: THEME.accent,
    fontWeight: 'bold',
    fontSize: 12,
  },

  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    padding: 20,
  },

  modal: {
    backgroundColor: THEME.card,
    padding: 25,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#333',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  modalTitle: {
    color: THEME.text,
    fontSize: 22,
    fontWeight: 'bold',
  },

  input: {
    backgroundColor: THEME.inputBg,
    color: THEME.text,
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },

  imagePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a0b2e',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: THEME.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
  },

  label: {
    color: THEME.textDim,
    marginBottom: 10,
    fontWeight: '600',
  },

  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 15,
  },

  statusBtn: {
    backgroundColor: THEME.inputBg,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },

  statusActive: {
    backgroundColor: THEME.accent,
    borderColor: THEME.accent,
  },

  statusText: {
    color: THEME.textDim,
    fontSize: 12,
  },

  ratingInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },

  saveBtn: {
    backgroundColor: THEME.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    elevation: 4,
  },

  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },
});