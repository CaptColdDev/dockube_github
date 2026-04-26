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

interface Tutorial {
  id: string;
  title: string;
  category: 'docker' | 'kubernetes';
  description: string;
  lessons: Lesson[];
}

interface Lesson {
  title: string;
  content: string;
  example?: string;
}

const tutorials: Tutorial[] = [
  {
    id: '1',
    title: 'Docker Basics',
    category: 'docker',
    description: 'Learn fundamental Docker concepts and commands',
    lessons: [
      {
        title: 'What is Docker?',
        content: 'Docker is a platform for developing, shipping, and running applications in containers. Containers are lightweight, standalone packages that include everything needed to run software.',
      },
      {
        title: 'Running Your First Container',
        content: 'Use `docker run` to start a container from an image.',
        example: 'docker run --name my-nginx -p 8080:80 nginx',
      },
      {
        title: 'Building Images',
        content: 'Create a Dockerfile to define your custom image.',
        example: 'FROM node:18-alpine\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD ["npm", "start"]',
      },
    ],
  },
  {
    id: '2',
    title: 'Kubernetes Pods',
    category: 'kubernetes',
    description: 'Understanding pods - the smallest deployable units in K8s',
    lessons: [
      {
        title: 'What is a Pod?',
        content: 'A Pod is the smallest deployable unit in Kubernetes. It represents a single instance of a running process and can contain one or more containers.',
      },
      {
        title: 'Creating Pods',
        content: 'Pods are usually created using YAML manifests.',
        example: 'apiVersion: v1\nkind: Pod\nmetadata:\n  name: nginx-pod\nspec:\n  containers:\n  - name: nginx\n    image: nginx:latest',
      },
      {
        title: 'Multi-Container Pods',
        content: 'Pods can run multiple containers that share network and storage.',
        example: 'spec:\n  containers:\n  - name: app\n    image: myapp:latest\n  - name: sidecar\n    image: logging-agent:latest',
      },
    ],
  },
  {
    id: '3',
    title: 'Services & Networking',
    category: 'kubernetes',
    description: 'Learn about K8s Services: ClusterIP, NodePort, LoadBalancer',
    lessons: [
      {
        title: 'Why Services?',
        content: 'Services provide stable networking for pods. Pods are ephemeral and can be recreated with different IPs, but Services provide a consistent endpoint.',
      },
      {
        title: 'ClusterIP Service',
        content: 'The default service type. Exposes the service on a cluster-internal IP.',
        example: 'apiVersion: v1\nkind: Service\nmetadata:\n  name: my-service\nspec:\n  type: ClusterIP\n  selector:\n    app: myapp\n  ports:\n  - port: 80\n    targetPort: 8080',
      },
      {
        title: 'NodePort Service',
        content: 'Exposes the service on each Node\'s IP at a static port.',
        example: 'spec:\n  type: NodePort\n  ports:\n  - port: 80\n    targetPort: 8080\n    nodePort: 30007',
      },
    ],
  },
  {
    id: '4',
    title: 'Deployments & ReplicaSets',
    category: 'kubernetes',
    description: 'Managing application replicas and updates',
    lessons: [
      {
        title: 'ReplicaSets',
        content: 'ReplicaSets ensure a specified number of pod replicas are running at any given time.',
      },
      {
        title: 'Deployments',
        content: 'Deployments provide declarative updates for Pods and ReplicaSets.',
        example: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: nginx-deployment\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: nginx\n  template:\n    metadata:\n      labels:\n        app: nginx\n    spec:\n      containers:\n      - name: nginx\n        image: nginx:latest',
      },
    ],
  },
  {
    id: '5',
    title: 'Labels & Selectors',
    category: 'kubernetes',
    description: 'Organizing and selecting resources',
    lessons: [
      {
        title: 'What are Labels?',
        content: 'Labels are key-value pairs attached to objects. They are used to organize and select subsets of objects.',
        example: 'metadata:\n  labels:\n    app: nginx\n    environment: production\n    tier: frontend',
      },
      {
        title: 'Label Selectors',
        content: 'Selectors allow you to filter objects based on their labels.',
        example: 'selector:\n  matchLabels:\n    app: nginx\n  matchExpressions:\n  - key: tier\n    operator: In\n    values:\n    - frontend\n    - backend',
      },
    ],
  },
  {
    id: '6',
    title: 'Taints & Tolerations',
    category: 'kubernetes',
    description: 'Controlling pod scheduling on nodes',
    lessons: [
      {
        title: 'Taints',
        content: 'Taints allow a node to repel certain pods. They are applied to nodes.',
        example: 'kubectl taint nodes node1 key=value:NoSchedule',
      },
      {
        title: 'Tolerations',
        content: 'Tolerations are applied to pods and allow them to schedule on nodes with matching taints.',
        example: 'spec:\n  tolerations:\n  - key: "key"\n    operator: "Equal"\n    value: "value"\n    effect: "NoSchedule"',
      },
    ],
  },
  {
    id: '7',
    title: 'Node Affinity',
    category: 'kubernetes',
    description: 'Advanced pod placement rules',
    lessons: [
      {
        title: 'Node Affinity',
        content: 'Node affinity is a more expressive way to constrain which nodes your pod can be scheduled on.',
        example: 'spec:\n  affinity:\n    nodeAffinity:\n      requiredDuringSchedulingIgnoredDuringExecution:\n        nodeSelectorTerms:\n        - matchExpressions:\n          - key: disktype\n            operator: In\n            values:\n            - ssd',
      },
    ],
  },
  {
    id: '8',
    title: 'Resource Limits',
    category: 'kubernetes',
    description: 'Managing CPU and memory for containers',
    lessons: [
      {
        title: 'Requests and Limits',
        content: 'Resource requests define the minimum resources a container needs. Limits define the maximum.',
        example: 'spec:\n  containers:\n  - name: app\n    image: myapp:latest\n    resources:\n      requests:\n        memory: "64Mi"\n        cpu: "250m"\n      limits:\n        memory: "128Mi"\n        cpu: "500m"',
      },
    ],
  },
];

export const TutorialsScreen: React.FC = () => {
  const navigation = useNavigation();
  const [selectedTutorial, setSelectedTutorial] = useState<Tutorial | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);

  if (selectedTutorial) {
    const currentLesson = selectedTutorial.lessons[currentLessonIndex];
    
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              setSelectedTutorial(null);
              setCurrentLessonIndex(0);
            }}
          >
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.tutorialTitle}>{selectedTutorial.title}</Text>
        </View>

        <ScrollView style={styles.lessonContent}>
          <Text style={styles.lessonTitle}>{currentLesson.title}</Text>
          <Text style={styles.lessonText}>{currentLesson.content}</Text>
          
          {currentLesson.example && (
            <View style={styles.exampleBox}>
              <Text style={styles.exampleLabel}>Example:</Text>
              <Text style={styles.exampleCode}>{currentLesson.example}</Text>
            </View>
          )}
        </ScrollView>

        <View style={styles.navigation}>
          <TouchableOpacity
            style={[styles.navButton, currentLessonIndex === 0 && styles.navButtonDisabled]}
            onPress={() => setCurrentLessonIndex(Math.max(0, currentLessonIndex - 1))}
            disabled={currentLessonIndex === 0}
          >
            <Text style={styles.navButtonText}>Previous</Text>
          </TouchableOpacity>
          
          <Text style={styles.progress}>
            {currentLessonIndex + 1} / {selectedTutorial.lessons.length}
          </Text>
          
          <TouchableOpacity
            style={[
              styles.navButton,
              currentLessonIndex === selectedTutorial.lessons.length - 1 && styles.navButtonDisabled,
            ]}
            onPress={() =>
              setCurrentLessonIndex(
                Math.min(selectedTutorial.lessons.length - 1, currentLessonIndex + 1)
              )
            }
            disabled={currentLessonIndex === selectedTutorial.lessons.length - 1}
          >
            <Text style={styles.navButtonText}>Next</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>📚 Interactive Tutorials</Text>
      </View>

      <ScrollView style={styles.tutorialsList}>
        <Text style={styles.categoryTitle}>Docker Tutorials</Text>
        {tutorials
          .filter(t => t.category === 'docker')
          .map(tutorial => (
            <TouchableOpacity
              key={tutorial.id}
              style={[styles.tutorialCard, { borderLeftColor: '#0db7ed' }]}
              onPress={() => setSelectedTutorial(tutorial)}
            >
              <Text style={styles.cardTitle}>{tutorial.title}</Text>
              <Text style={styles.cardDescription}>{tutorial.description}</Text>
              <Text style={styles.cardLessons}>{tutorial.lessons.length} lessons</Text>
            </TouchableOpacity>
          ))}

        <Text style={[styles.categoryTitle, { marginTop: 20 }]}>Kubernetes Tutorials</Text>
        {tutorials
          .filter(t => t.category === 'kubernetes')
          .map(tutorial => (
            <TouchableOpacity
              key={tutorial.id}
              style={[styles.tutorialCard, { borderLeftColor: '#326ce5' }]}
              onPress={() => setSelectedTutorial(tutorial)}
            >
              <Text style={styles.cardTitle}>{tutorial.title}</Text>
              <Text style={styles.cardDescription}>{tutorial.description}</Text>
              <Text style={styles.cardLessons}>{tutorial.lessons.length} lessons</Text>
            </TouchableOpacity>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0e27',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2e45',
  },
  backButton: {
    marginRight: 12,
  },
  backButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  tutorialTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 8,
  },
  tutorialsList: {
    flex: 1,
    padding: 16,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  tutorialCard: {
    backgroundColor: '#1a1f3a',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#8b9dc3',
    marginBottom: 8,
  },
  cardLessons: {
    fontSize: 12,
    color: '#6b7c9a',
  },
  lessonContent: {
    flex: 1,
    padding: 20,
  },
  lessonTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  lessonText: {
    fontSize: 16,
    color: '#8b9dc3',
    lineHeight: 24,
    marginBottom: 20,
  },
  exampleBox: {
    backgroundColor: '#1a1f3a',
    borderRadius: 8,
    padding: 16,
    marginTop: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#4caf50',
  },
  exampleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4caf50',
    marginBottom: 8,
  },
  exampleCode: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#d4d4d4',
    lineHeight: 20,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#2a2e45',
  },
  navButton: {
    backgroundColor: '#326ce5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  navButtonDisabled: {
    backgroundColor: '#4a5568',
    opacity: 0.5,
  },
  navButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  progress: {
    color: '#8b9dc3',
    fontSize: 14,
    fontWeight: '600',
  },
});
