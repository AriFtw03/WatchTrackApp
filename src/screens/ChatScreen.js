import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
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

export default function ChatScreen({ route, navigation }) {
  const { friend, recommendation } = route.params;

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const flatListRef = useRef();

  useEffect(() => {
    fetchMessages();

    const interval = setInterval(fetchMessages, 3000);

    if (recommendation) {
      sendAutoMessage(`Te recomiendo ver: ${recommendation.title}`);
    }

    return () => clearInterval(interval);
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await axios.get(`${API_URL}/chat/${friend.id}/`, {
        auth: CURRENT_USER,
      });
      setMessages(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const sendMessage = async () => {
    if (!text.trim()) return;

    try {
      await axios.post(
        `${API_URL}/chat/${friend.id}/`,
        { content: text },
        { auth: CURRENT_USER }
      );

      setText('');
      fetchMessages();
    } catch (error) {
      console.error(error);
    }
  };

  const sendAutoMessage = async (content) => {
    try {
      await axios.post(
        `${API_URL}/chat/${friend.id}/`,
        { content },
        { auth: CURRENT_USER }
      );
      fetchMessages();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: THEME.background }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <StatusBar barStyle="light-content" backgroundColor={THEME.background} />

        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={THEME.text} />
          </TouchableOpacity>

          <View style={styles.headerInfo}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={20} color={THEME.primary} />
            </View>
            <Text style={styles.title}>{friend.username}</Text>
          </View>
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id.toString()}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isMe = item.sender_username === CURRENT_USER.username;

            return (
              <View style={[
                styles.message,
                isMe ? styles.myMessage : styles.theirMessage
              ]}>
                <Text style={[
                  styles.messageText,
                  isMe ? { color: THEME.text } : { color: THEME.text }
                ]}>
                  {item.content}
                </Text>
                <Text style={styles.time}>
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            );
          }}
        />

        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={text}
              onChangeText={setText}
              placeholder="Escribe un mensaje..."
              placeholderTextColor={THEME.textDim}
            />
            <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
              <Ionicons name="send" size={20} color={THEME.background} />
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
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingTop: Platform.OS === 'ios' ? 10 : 25,
    paddingBottom: 15,
    backgroundColor: THEME.card,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },

  backBtn: {
    padding: 5,
    marginRight: 10,
  },

  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1a0b2e',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: THEME.primary,
  },

  title: {
    color: THEME.text,
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },

  listContent: {
    padding: 15,
  },

  message: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    maxWidth: '80%',
  },

  myMessage: {
    backgroundColor: THEME.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 2,
  },

  theirMessage: {
    backgroundColor: THEME.inputBg,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: '#333',
  },

  messageText: {
    fontSize: 16,
  },

  time: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 10,
    alignSelf: 'flex-end',
    marginTop: 4,
  },

  inputContainer: {
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: Platform.OS === 'ios' ? 20 : 35,
    backgroundColor: THEME.card,
    borderTopWidth: 1,
    borderTopColor: '#222',
  },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: THEME.background,
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#333',
  },

  input: {
    flex: 1,
    color: THEME.text,
    fontSize: 16,
    paddingVertical: 5,
  },

  sendBtn: {
    backgroundColor: THEME.accent,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
});