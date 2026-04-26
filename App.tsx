import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { DockerProvider } from './src/contexts/DockerContext';
import { KubernetesProvider } from './src/contexts/KubernetesContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { DockerScreen } from './src/screens/DockerScreen';
import { KubernetesScreen } from './src/screens/KubernetesScreen';
import { TutorialsScreen } from './src/screens/TutorialsScreen';
import { LabScreen } from './src/screens/LabScreen';

type RootStackParamList = {
  Home: undefined;
  Docker: undefined;
  Kubernetes: undefined;
  Tutorials: undefined;
  Lab: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <DockerProvider>
      <KubernetesProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerStyle: {
                backgroundColor: '#0a0e27',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
              cardStyle: {
                backgroundColor: '#0a0e27',
              },
            }}
          >
            <Stack.Screen
              name="Home"
              component={HomeScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Docker"
              component={DockerScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Kubernetes"
              component={KubernetesScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Tutorials"
              component={TutorialsScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="Lab"
              component={LabScreen}
              options={{ headerShown: false }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </KubernetesProvider>
    </DockerProvider>
  );
}
