import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CodeEditor } from '../components/CodeEditor';
import { useKubernetes } from '../contexts/KubernetesContext';

export const KubernetesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { state, createPod, createDeployment, createService } = useKubernetes();
  const [activeTab, setActiveTab] = useState<'cluster' | 'editor' | 'resources'>('cluster');
  const [yamlContent, setYamlContent] = useState(
    `apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
  labels:
    app: nginx
spec:
  containers:
  - name: nginx
    image: nginx:latest
    ports:
    - containerPort: 80`
  );

  const applyYaml = () => {
    // Simple YAML parser for demo
    try {
      if (yamlContent.includes('kind: Pod')) {
        createPod({
          name: 'nginx-pod',
          namespace: 'default',
          containers: [{
            name: 'nginx',
            image: 'nginx:latest',
            ports: [{ containerPort: 80, protocol: 'TCP' as const }],
            env: [],
          }],
          labels: { app: 'nginx' },
        });
        Alert.alert('Success', 'Pod created successfully!');
      } else if (yamlContent.includes('kind: Deployment')) {
        createDeployment({
          name: 'nginx-deployment',
          namespace: 'default',
          replicas: 3,
          labels: { app: 'nginx' },
          containers: [{
            name: 'nginx',
            image: 'nginx:latest',
            ports: [{ containerPort: 80, protocol: 'TCP' as const }],
            env: [],
          }],
        });
        Alert.alert('Success', 'Deployment created successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'Error parsing YAML');
    }
  };

  const renderClusterView = () => (
    <ScrollView style={styles.clusterView}>
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{state.nodes.length}</Text>
          <Text style={styles.statLabel}>Nodes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{state.pods.length}</Text>
          <Text style={styles.statLabel}>Pods</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{state.services.length}</Text>
          <Text style={styles.statLabel}>Services</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{state.deployments.length}</Text>
          <Text style={styles.statLabel}>Deployments</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Nodes</Text>
      {state.nodes.map(node => (
        <View key={node.id} style={styles.resourceCard}>
          <View style={styles.resourceHeader}>
            <Text style={styles.resourceName}>{node.name}</Text>
            <View style={[styles.statusBadge, node.status === 'Ready' && styles.statusReady]}>
              <Text style={styles.statusText}>{node.status}</Text>
            </View>
          </View>
          <Text style={styles.resourceDetail}>Roles: {node.roles.join(', ')}</Text>
          <Text style={styles.resourceDetail}>
            CPU: {node.capacity.cpu} | Memory: {node.capacity.memory}
          </Text>
          {node.taints.length > 0 && (
            <Text style={styles.resourceDetail}>
              Taints: {node.taints.map(t => t.key).join(', ')}
            </Text>
          )}
        </View>
      ))}

      <Text style={styles.sectionTitle}>Namespaces</Text>
      {state.namespaces.map(ns => (
        <View key={ns.id} style={[styles.resourceCard, { borderLeftColor: '#4caf50' }]}>
          <Text style={styles.resourceName}>{ns.name}</Text>
          <Text style={styles.resourceDetail}>Status: {ns.status}</Text>
        </View>
      ))}
    </ScrollView>
  );

  const renderResourcesView = () => (
    <ScrollView style={styles.resourcesList}>
      <Text style={styles.sectionTitle}>Pods</Text>
      {state.pods.map(pod => (
        <View key={pod.id} style={styles.resourceCard}>
          <View style={styles.resourceHeader}>
            <Text style={styles.resourceName}>{pod.name}</Text>
            <View style={[
              styles.statusBadge,
              pod.status === 'Running' && styles.statusRunning,
              pod.status === 'Pending' && styles.statusPending,
            ]}>
              <Text style={styles.statusText}>{pod.status}</Text>
            </View>
          </View>
          <Text style={styles.resourceDetail}>Namespace: {pod.namespace}</Text>
          <Text style={styles.resourceDetail}>Node: {pod.nodeName || 'Unscheduled'}</Text>
          <Text style={styles.resourceDetail}>
            Containers: {pod.containers.map(c => c.name).join(', ')}
          </Text>
        </View>
      ))}

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Services</Text>
      {state.services.map(service => (
        <View key={service.id} style={[styles.resourceCard, { borderLeftColor: '#ff9800' }]}>
          <View style={styles.resourceHeader}>
            <Text style={styles.resourceName}>{service.name}</Text>
            <View style={styles.typeBadge}>
              <Text style={styles.typeText}>{service.type}</Text>
            </View>
          </View>
          <Text style={styles.resourceDetail}>Namespace: {service.namespace}</Text>
          <Text style={styles.resourceDetail}>ClusterIP: {service.clusterIP}</Text>
          <Text style={styles.resourceDetail}>
            Ports: {service.ports.map(p => p.port).join(', ')}
          </Text>
        </View>
      ))}

      <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Deployments</Text>
      {state.deployments.map(deployment => (
        <View key={deployment.id} style={[styles.resourceCard, { borderLeftColor: '#9c27b0' }]}>
          <Text style={styles.resourceName}>{deployment.name}</Text>
          <Text style={styles.resourceDetail}>Namespace: {deployment.namespace}</Text>
          <Text style={styles.resourceDetail}>Replicas: {deployment.replicas}</Text>
          <Text style={styles.resourceDetail}>
            Strategy: {deployment.strategy.type}
          </Text>
        </View>
      ))}
    </ScrollView>
  );

  const renderEditorView = () => (
    <View style={styles.editorContainer}>
      <CodeEditor
        value={yamlContent}
        onChange={setYamlContent}
        language="yaml"
        placeholder="Write your Kubernetes YAML here..."
      />
      <TouchableOpacity style={styles.applyButton} onPress={applyYaml}>
        <Text style={styles.applyButtonText}>kubectl apply</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>☸️ Kubernetes Cluster</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'cluster' && styles.activeTab]}
          onPress={() => setActiveTab('cluster')}
        >
          <Text style={[styles.tabText, activeTab === 'cluster' && styles.activeTabText]}>
            Cluster
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'resources' && styles.activeTab]}
          onPress={() => setActiveTab('resources')}
        >
          <Text style={[styles.tabText, activeTab === 'resources' && styles.activeTabText]}>
            Resources
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'editor' && styles.activeTab]}
          onPress={() => setActiveTab('editor')}
        >
          <Text style={[styles.tabText, activeTab === 'editor' && styles.activeTabText]}>
            YAML Editor
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {activeTab === 'cluster' && renderClusterView()}
        {activeTab === 'resources' && renderResourcesView()}
        {activeTab === 'editor' && renderEditorView()}
      </View>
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
    color: '#326ce5',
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
    borderBottomColor: '#326ce5',
  },
  tabText: {
    color: '#8b9dc3',
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#326ce5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  clusterView: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#1a1f3a',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#326ce5',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#8b9dc3',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    marginTop: 8,
  },
  resourcesList: {
    flex: 1,
  },
  resourceCard: {
    backgroundColor: '#1a1f3a',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#326ce5',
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
    backgroundColor: '#4a5568',
  },
  statusReady: {
    backgroundColor: '#2d5f2e',
  },
  statusRunning: {
    backgroundColor: '#2d5f2e',
  },
  statusPending: {
    backgroundColor: '#5f4a2d',
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#ff9800',
  },
  typeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  editorContainer: {
    flex: 1,
  },
  applyButton: {
    backgroundColor: '#326ce5',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
