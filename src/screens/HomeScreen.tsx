import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Logo } from '../components/Logo';
import { useKubernetes } from '../contexts/KubernetesContext';

type RootStackParamList = {
  Home: undefined;
  Docker: undefined;
  Kubernetes: undefined;
  Tutorials: undefined;
  Lab: undefined;
};

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [input, setInput] = useState('');
  const [submittedText, setSubmittedText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const k8s = useKubernetes();

  const handleInputChange = (text: string) => setInput(text);
  const handleSubmit = () => {
    if (input.trim()) {
      setSubmittedText(input);
      setInput('');
      Keyboard.dismiss();
    }
  };

  const handleRestartLab = () => {
    Alert.alert(
      'Restart Lab?',
      'This will reset all your progress and clear the Kubernetes cluster. Are you sure?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Restart',
          style: 'destructive',
          onPress: () => {
            k8s.resetCluster();
            Alert.alert('Lab Restarted', 'The Kubernetes cluster has been reset to initial state.');
          },
        },
      ]
    );
  };

  const features = [
    {
      title: 'Docker Playground',
      description: 'Learn container basics with hands-on Docker commands',
      color: '#0db7ed',
      route: 'Docker' as const,
      icon: '🐳',
    },
    {
      title: 'Kubernetes Cluster',
      description: 'Practice K8s orchestration with a simulated cluster',
      color: '#326ce5',
      route: 'Kubernetes' as const,
      icon: '☸️',
    },
    {
      title: 'Lab 1: Pods Basics',
      description: 'Hands-on challenge using kubectl, nano, and bash',
      color: '#ff6b6b',
      route: 'Lab' as const,
      icon: '🧪',
    },
    {
      title: 'Interactive Tutorials',
      description: 'Step-by-step lessons for all concepts',
      color: '#4caf50',
      route: 'Tutorials' as const,
      icon: '📚',
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={60}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Logo size={120} />
            <Text style={styles.title}>Dockube</Text>
            <Text style={styles.subtitle}>
              Master Docker & Kubernetes Anywhere
            </Text>
            <Text style={styles.description}>
              Offline training playground for container orchestration
            </Text>
          </View>

          {/* User Input Section */}
          <View style={styles.inputSection}>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>Type Command:</Text>
              <TextInput
                style={[styles.input, isFocused && styles.inputFocused]}
                placeholder="docker ps -a"
                placeholderTextColor="#5a6a8c"
                value={input}
                onChangeText={handleInputChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                blurOnSubmit={true}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
              />
              {input ? (
                <View style={styles.livePreview}>
                  <Text style={styles.livePreviewLabel}>You're typing:</Text>
                  <Text style={styles.livePreviewText}>{input}</Text>
                  <Text style={styles.charCount}>{input.length} characters</Text>
                </View>
              ) : null}
            </View>
            <TouchableOpacity 
              style={[styles.button, !input.trim() && styles.buttonDisabled]} 
              onPress={handleSubmit}
              disabled={!input.trim()}
            >
              <Text style={styles.buttonText}>Submit</Text>
            </TouchableOpacity>
          </View>
          {submittedText ? (
            <View style={styles.resultContainer}>
              <Text style={styles.resultLabel}>✓ Submitted:</Text>
              <Text style={styles.resultText}>{submittedText}</Text>
            </View>
          ) : null}

          <View style={styles.featuresContainer}>
            {features.map((feature, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.featureCard, { borderLeftColor: feature.color }]}
                onPress={() => navigation.navigate(feature.route)}
                activeOpacity={0.7}
              >
                <Text style={styles.featureIcon}>{feature.icon}</Text>
                <View style={styles.featureContent}>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDescription}>
                    {feature.description}
                  </Text>
                </View>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            ))}
            
            {/* Restart Lab Button */}
            <TouchableOpacity
              style={styles.restartCard}
              onPress={handleRestartLab}
              activeOpacity={0.7}
            >
              <Text style={styles.restartIcon}>🔄</Text>
              <View style={styles.featureContent}>
                <Text style={styles.restartTitle}>Restart Lab</Text>
                <Text style={styles.restartDescription}>
                  Reset Kubernetes cluster and clear all progress
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>✨ Fully Offline</Text>
            <Text style={styles.infoText}>
              Practice on the subway, airplane, or anywhere without internet
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>v1.0.0 • Made for Learning</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  logo: {
    fontSize: 60,
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#8b9dc3',
    fontWeight: '600',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#6b7c9a',
    textAlign: 'center',
  },
  inputSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    marginTop: 10,
    width: '100%',
    alignSelf: 'center',
    gap: 12,
  },
  inputWrapper: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    color: '#8b9dc3',
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 2,
    borderColor: '#2a3556',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#0f1525',
    color: '#00ff9f',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '500',
  },
  inputFocused: {
    borderColor: '#326ce5',
    backgroundColor: '#1a1f3a',
    shadowColor: '#326ce5',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  livePreview: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#1a1f3a',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#00ff9f',
  },
  livePreviewLabel: {
    fontSize: 12,
    color: '#8b9dc3',
    marginBottom: 4,
  },
  livePreviewText: {
    fontSize: 15,
    color: '#00ff9f',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
  },
  charCount: {
    fontSize: 11,
    color: '#5a6a8c',
    marginTop: 4,
  },
  button: {
    backgroundColor: '#326ce5',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginTop: 28,
  },
  buttonDisabled: {
    backgroundColor: '#2a3556',
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  resultContainer: {
    marginTop: 8,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#1e3a5f',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#326ce5',
  },
  resultLabel: {
    fontSize: 14,
    color: '#8b9dc3',
    marginBottom: 6,
    fontWeight: '600',
  },
  resultText: {
    fontSize: 16,
    color: '#00ff9f',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
  },
  featuresContainer: {
    marginBottom: 30,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1f3a',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  featureIcon: {
    fontSize: 40,
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
    color: '#8b9dc3',
  },
  arrow: {
    fontSize: 30,
    color: '#4a5568',
    marginLeft: 8,
  },
  restartCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2a1f1f',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  restartIcon: {
    fontSize: 40,
    marginRight: 16,
  },
  restartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ff9800',
    marginBottom: 4,
  },
  restartDescription: {
    fontSize: 13,
    color: '#c9b38b',
  },
  infoBox: {
    backgroundColor: '#1e3a5f',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#326ce5',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#8b9dc3',
    lineHeight: 20,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    color: '#4a5568',
  },
});
