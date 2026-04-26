import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Terminal } from '../components/Terminal';
import { CodeEditor } from '../components/CodeEditor';
import { useDocker } from '../contexts/DockerContext';

export const DockerScreen: React.FC = () => {
  const navigation = useNavigation();
  const { state, executeCommand } = useDocker();
  const [activeTab, setActiveTab] = useState<'terminal' | 'editor' | 'containers'>('terminal');
  const [dockerfileContent, setDockerfileContent] = useState(
    '# Example Dockerfile\nFROM node:18-alpine\n\nWORKDIR /app\n\nCOPY package*.json ./\nRUN npm install\n\nCOPY . .\n\nEXPOSE 3000\nCMD ["npm", "start"]'
  );

  const handleDockerCommand = (command: string): string => {
    return executeCommand(command);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'terminal':
        return (
          <Terminal
            onCommand={handleDockerCommand}
            initialHistory={[
              'Welcome to Docker Playground!',
              'Try commands like:',
              '  docker ps -a',
              '  docker images',
              '  docker run --name mynginx -p 8080:80 nginx',
              '',
            ]}
          />
        );
      
      case 'editor':
        return (
          <View style={styles.editorContainer}>
            <CodeEditor
              value={dockerfileContent}
              onChange={setDockerfileContent}
              language="dockerfile"
              placeholder="Write your Dockerfile here..."
            />
            <TouchableOpacity
              style={styles.buildButton}
              onPress={() => {
                handleDockerCommand('docker build -t myimage .');
              }}
            >
              <Text style={styles.buildButtonText}>Build Image</Text>
            </TouchableOpacity>
          </View>
        );
      
      case 'containers':
        return (
          <ScrollView style={styles.resourcesList}>
            <Text style={styles.sectionTitle}>Running Containers</Text>
            {state.containers
              .filter(c => c.status === 'running')
              .map(container => (
                <View key={container.id} style={styles.resourceCard}>
                  <View style={styles.resourceHeader}>
                    <Text style={styles.resourceName}>{container.name}</Text>
                    <View style={[styles.statusBadge, styles.statusRunning]}>
                      <Text style={styles.statusText}>Running</Text>
                    </View>
                  </View>
                  <Text style={styles.resourceDetail}>Image: {container.image}</Text>
                  <Text style={styles.resourceDetail}>
                    ID: {container.id.substring(0, 12)}
                  </Text>
                  {container.ports.length > 0 && (
                    <Text style={styles.resourceDetail}>
                      Ports: {container.ports.map(p => `${p.hostPort}:${p.containerPort}`).join(', ')}
                    </Text>
                  )}
                </View>
              ))}
            
            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Stopped Containers</Text>
            {state.containers
              .filter(c => c.status === 'stopped')
              .map(container => (
                <View key={container.id} style={styles.resourceCard}>
                  <View style={styles.resourceHeader}>
                    <Text style={styles.resourceName}>{container.name}</Text>
                    <View style={[styles.statusBadge, styles.statusStopped]}>
                      <Text style={styles.statusText}>Stopped</Text>
                    </View>
                  </View>
                  <Text style={styles.resourceDetail}>Image: {container.image}</Text>
                  <Text style={styles.resourceDetail}>
                    ID: {container.id.substring(0, 12)}
                  </Text>
                </View>
              ))}

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Images</Text>
            {state.images.map(image => (
              <View key={image.id} style={styles.resourceCard}>
                <Text style={styles.resourceName}>{image.name}:{image.tag}</Text>
                <Text style={styles.resourceDetail}>
                  ID: {image.id.substring(0, 12)}
                </Text>
                <Text style={styles.resourceDetail}>
                  Size: {(image.size / 1000000).toFixed(2)} MB
                </Text>
              </View>
            ))}
          </ScrollView>
        );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🐳 Docker Playground</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'terminal' && styles.activeTab]}
          onPress={() => setActiveTab('terminal')}
        >
          <Text style={[styles.tabText, activeTab === 'terminal' && styles.activeTabText]}>
            Terminal
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'editor' && styles.activeTab]}
          onPress={() => setActiveTab('editor')}
        >
          <Text style={[styles.tabText, activeTab === 'editor' && styles.activeTabText]}>
            Dockerfile
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'containers' && styles.activeTab]}
          onPress={() => setActiveTab('containers')}
        >
          <Text style={[styles.tabText, activeTab === 'containers' && styles.activeTabText]}>
            Resources
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>{renderContent()}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2e45',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  backButtonText: {
    color: '#0db7ed',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#1a1f3a',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2e45',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#0db7ed',
  },
  tabText: {
    color: '#8b9dc3',
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#0db7ed',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  editorContainer: {
    flex: 1,
  },
  buildButton: {
    backgroundColor: '#0db7ed',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  buildButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resourcesList: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  resourceCard: {
    backgroundColor: '#1a1f3a',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#0db7ed',
  },
  resourceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resourceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  resourceDetail: {
    fontSize: 13,
    color: '#8b9dc3',
    marginTop: 4,
    fontFamily: 'monospace',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusRunning: {
    backgroundColor: '#2d5f2e',
  },
  statusStopped: {
    backgroundColor: '#5f2d2d',
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
});
