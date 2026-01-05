import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';

// Screens
import LoginScreen from './src/screens/LoginScreen';
import MediaScreen from './src/screens/MediaScreen';
import MediaDetailScreen from './src/screens/MediaDetailScreen';
import FriendsScreen from './src/screens/FriendsScreen';
import ChatScreen from './src/screens/ChatScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import InboxScreen from './src/screens/InboxScreen';
import RecommendScreen from './src/screens/RecommendScreen';


const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#000',
          borderTopColor: '#333',
          height: 60,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: '#8A2BE2',
        tabBarIcon: ({ color, size }) => {
          let iconName = 'film';

          if (route.name === 'Series') iconName = 'tv';
          if (route.name === 'Amigos') iconName = 'people';

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Películas"
        component={MediaScreen}
        initialParams={{ type: 'movie' }}
      />
      <Tab.Screen
        name="Series"
        component={MediaScreen}
        initialParams={{ type: 'series' }}
      />
      <Tab.Screen
        name="Amigos"
        component={FriendsScreen}
      />

      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
/>

    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeTabs} />
        <Stack.Screen name="Detail" component={MediaDetailScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="Inbox"component={InboxScreen}/>
        <Stack.Screen name="Recommend" component={RecommendScreen} options={{ headerShown: true, title: 'Recomendar', headerTintColor: '#fff', headerStyle: { backgroundColor: '#000' } }}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}
