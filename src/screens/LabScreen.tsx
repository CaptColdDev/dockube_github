import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { PseudoShell } from '../components/PseudoShell';
import { useKubernetes } from '../contexts/KubernetesContext';
import { lab1 } from '../data/labs';
import { Lab, LabTask, ShellState } from '../types/lab';
import { SYNTAX_CHEATSHEET } from '../data/syntaxCheatsheet';

export const LabScreen: React.FC = () => {
  const navigation = useNavigation();
  const k8s = useKubernetes();
  const [currentLab, setCurrentLab] = useState<Lab>(lab1);
  const [userAnswer, setUserAnswer] = useState('');
  const [shellState, setShellState] = useState<ShellState>({
    currentDirectory: '~',
    currentNamespace: 'default',
    editor: { isOpen: false, filename: '', content: '' },
    files: {
      'syntax-cheatsheet.yaml': SYNTAX_CHEATSHEET,
    },
  });

  useEffect(() => {
    // Check and update task completion
    const updatedTasks = currentLab.tasks.map(task => ({
      ...task,
      completed: task.verification(k8s.state),
    }));
    
    const completedCount = updatedTasks.filter(t => t.completed).length;
    const totalProgress = Math.round((completedCount / updatedTasks.length) * 100);
    
    if (completedCount !== currentLab.tasks.filter(t => t.completed).length) {
      setCurrentLab({
        ...currentLab,
        tasks: updatedTasks,
        totalProgress,
      });
      // Clear user answer when task changes
      setUserAnswer('');
    }
  }, [k8s.state]);

  const handleCommand = (command: string): { output: string; shellState?: ShellState } => {
    const cmd = command.trim();
    
    // Help command
    if (cmd === 'help' || cmd === 'help kubectl') {
      return {
        output: `
Available Commands:
  kubectl get [pods|services|deployments|all] [-n namespace]
  kubectl create namespace <name>
  kubectl create secret generic <name> --from-literal=key=value
  kubectl apply -f <file.yaml>
  kubectl describe [pod|service|deployment] <name> [-n namespace]
  kubectl delete [pod|service|deployment] <name> [-n namespace]
  
  nano <filename>         - Open file editor
  cat <filename>          - Display file content
  ls                      - List files
  clear                   - Clear terminal
  help                    - Show this help
  hint                    - Get hint for current task
  progress                - Show lab progress

📘 Syntax Reference:
  nano syntax-cheatsheet.yaml  - View YAML syntax examples for all K8s resources
        `.trim(),
      };
    }

    // Hint command
    if (cmd === 'hint') {
      const currentTask = currentLab.tasks.find(t => !t.completed);
      if (currentTask) {
        return {
          output: `💡 Hint: ${currentTask.hint}`,
        };
      }
      return { output: '✓ All tasks completed! Great job!' };
    }

    // Progress command
    if (cmd === 'progress') {
      const completed = currentLab.tasks.filter(t => t.completed).length;
      const total = currentLab.tasks.length;
      return {
        output: `
📊 Lab Progress: ${completed}/${total} tasks completed (${currentLab.totalProgress}%)

Current Task: ${currentLab.tasks.find(t => !t.completed)?.title || 'All Done!'}
        `.trim(),
      };
    }

    // Clear command
    if (cmd === 'clear') {
      return { output: '\n'.repeat(50) };
    }

    // Nano command
    if (cmd.startsWith('nano ')) {
      const filename = cmd.split(' ')[1];
      if (!filename) {
        return { output: '✗ Usage: nano <filename>' };
      }
      
      const newShellState = {
        ...shellState,
        editor: {
          isOpen: true,
          filename,
          content: shellState.files[filename] || '',
        },
      };
      
      return {
        output: `Opening ${filename} in nano...`,
        shellState: newShellState,
      };
    }

    // Cat command
    if (cmd.startsWith('cat ')) {
      const filename = cmd.split(' ')[1];
      if (shellState.files[filename]) {
        return { output: shellState.files[filename] };
      }
      return { output: `✗ cat: ${filename}: No such file or directory` };
    }

    // Ls command
    if (cmd === 'ls') {
      const files = Object.keys(shellState.files);
      return {
        output: files.length > 0 ? files.join('  ') : 'No files',
      };
    }

    // Kubectl commands
    if (cmd.startsWith('kubectl ')) {
      const result = handleKubectlCommand(cmd);
      return result;
    }

    return { output: `✗ Command not found: ${cmd}\nType 'help' for available commands` };
  };

  const handleKubectlCommand = (cmd: string): { output: string; shellState?: ShellState } => {
    const parts = cmd.split(' ').filter(p => p);
    const action = parts[1];

    // kubectl --help or kubectl -h
    if (action === '--help' || action === '-h') {
      return {
        output: `
kubectl controls the Kubernetes cluster manager.

Basic Commands:
  create         Create a resource from a file or stdin
  get            Display one or many resources
  delete         Delete resources by filenames, stdin, resources and names
  apply          Apply a configuration to a resource by filename or stdin
  describe       Show details of a specific resource

Flags:
  -n, --namespace      Namespace scope
  -o, --output         Output format (yaml, json, wide)
  --dry-run=client     Preview the object without creating it
  -h, --help           Help for kubectl

Examples:
  kubectl get pods
  kubectl get pod my-pod -o yaml
  kubectl create namespace dev
  kubectl apply -f pod.yaml
  kubectl get pods -o yaml > output.yaml
  kubectl create deployment nginx --image=nginx --dry-run=client -o yaml
        `.trim(),
      };
    }

    // Check for file redirection (>)
    let outputFile: string | null = null;
    let actualCmd = cmd;
    if (cmd.includes(' > ')) {
      const redirectParts = cmd.split(' > ');
      actualCmd = redirectParts[0].trim();
      outputFile = redirectParts[1].trim();
    }

    // Re-parse parts after handling redirection
    const actualParts = actualCmd.split(' ').filter(p => p);
    const actualAction = actualParts[1];

    // Check for --dry-run flag
    const isDryRun = actualCmd.includes('--dry-run=client') || actualCmd.includes('--dry-run');

    // Check for output format
    const outputFormat = actualCmd.includes('-o yaml') || actualCmd.includes('--output=yaml') || actualCmd.includes('--output yaml') ? 'yaml' : 
                        actualCmd.includes('-o json') || actualCmd.includes('--output=json') || actualCmd.includes('--output json') ? 'json' : 'table';

    // kubectl get
    if (actualAction === 'get') {
      const resource = actualParts[2];
      const namespace = actualParts.includes('-n') ? actualParts[actualParts.indexOf('-n') + 1] : 'default';
      
      if (resource === 'pods' || resource === 'pod') {
        const pods = k8s.state.pods.filter(p => p.namespace === namespace);
        
        // Handle specific pod name
        const podName = actualParts[3] && !actualParts[3].startsWith('-') ? actualParts[3] : null;
        const filteredPods = podName ? pods.filter(p => p.name === podName) : pods;
        
        if (filteredPods.length === 0) return { output: podName ? `Error: pod "${podName}" not found` : 'No pods found' };
        
        let output = '';
        if (outputFormat === 'yaml') {
          if (podName && filteredPods.length === 1) {
            const pod = filteredPods[0];
            output = `apiVersion: v1
kind: Pod
metadata:
  name: ${pod.name}
  namespace: ${pod.namespace}
  labels:
${Object.entries(pod.labels || {}).map(([k, v]) => `    ${k}: ${v}`).join('\n') || '    {}'}
spec:
  containers:
${pod.containers.map(c => `  - name: ${c.name}
    image: ${c.image}`).join('\n')}
  nodeName: ${pod.nodeName || 'null'}
status:
  phase: ${pod.status}`;
          } else {
            output = `apiVersion: v1
items:
${filteredPods.map(p => `- apiVersion: v1
  kind: Pod
  metadata:
    name: ${p.name}
    namespace: ${p.namespace}
  spec:
    containers:
${p.containers.map(c => `    - name: ${c.name}
      image: ${c.image}`).join('\n')}
  status:
    phase: ${p.status}`).join('\n')}
kind: List`;
          }
        } else {
          output = 'NAME                    NAMESPACE       STATUS      NODE\n';
          filteredPods.forEach(p => {
            output += `${p.name.padEnd(24)}${p.namespace.padEnd(16)}${p.status.padEnd(12)}${p.nodeName || 'None'}\n`;
          });
        }
        
        // Handle file redirection
        if (outputFile) {
          const newShellState = {
            ...shellState,
            files: {
              ...shellState.files,
              [outputFile]: output,
            },
          };
          return { output: `✓ Output written to ${outputFile}`, shellState: newShellState };
        }
        
        return { output };
      }
      
      if (resource === 'services' || resource === 'svc') {
        const services = k8s.state.services.filter(s => s.namespace === namespace);
        if (services.length === 0) return { output: 'No services found' };
        
        let output = '';
        if (outputFormat === 'yaml') {
          output = `apiVersion: v1
items:
${services.map(s => `- apiVersion: v1
  kind: Service
  metadata:
    name: ${s.name}
    namespace: ${s.namespace}
  spec:
    type: ${s.type}
    selector:
${Object.entries(s.selector || {}).map(([k, v]) => `      ${k}: ${v}`).join('\n') || '      {}'}
    ports:
${s.ports?.map(p => `    - port: ${p.port}
      targetPort: ${p.targetPort}${p.nodePort ? `
      nodePort: ${p.nodePort}` : ''}`).join('\n') || '    []'}`).join('\n')}
kind: List`;
        } else {
          output = 'NAME                TYPE            CLUSTER-IP\n';
          services.forEach(s => {
            output += `${s.name.padEnd(20)}${s.type.padEnd(16)}${s.clusterIP || 'None'}\n`;
          });
        }
        
        if (outputFile) {
          const newShellState = {
            ...shellState,
            files: { ...shellState.files, [outputFile]: output },
          };
          return { output: `✓ Output written to ${outputFile}`, shellState: newShellState };
        }
        
        return { output };
      }
      
      if (resource === 'deployments' || resource === 'deploy') {
        const deployments = k8s.state.deployments.filter(d => d.namespace === namespace);
        if (deployments.length === 0) return { output: 'No deployments found' };
        
        let output = '';
        if (outputFormat === 'yaml') {
          output = `apiVersion: apps/v1
items:
${deployments.map(d => `- apiVersion: apps/v1
  kind: Deployment
  metadata:
    name: ${d.name}
    namespace: ${d.namespace}
  spec:
    replicas: ${d.replicas}
    selector:
      matchLabels:
${Object.entries(d.selector?.matchLabels || {}).map(([k, v]) => `        ${k}: ${v}`).join('\n') || '        {}'}
    template:
      metadata:
        labels:
${Object.entries(d.template?.metadata?.labels || {}).map(([k, v]) => `          ${k}: ${v}`).join('\n') || '          {}'}
      spec:
        containers:
${d.template?.spec?.containers?.map(c => `        - name: ${c.name}
          image: ${c.image}`).join('\n') || '        []'}`).join('\n')}
kind: List`;
        } else {
          output = 'NAME                REPLICAS    NAMESPACE\n';
          deployments.forEach(d => {
            output += `${d.name.padEnd(20)}${d.replicas}           ${d.namespace}\n`;
          });
        }
        
        if (outputFile) {
          const newShellState = {
            ...shellState,
            files: { ...shellState.files, [outputFile]: output },
          };
          return { output: `✓ Output written to ${outputFile}`, shellState: newShellState };
        }
        
        return { output };
      }
      
      if (resource === 'namespaces' || resource === 'ns') {
        let output = 'NAME                STATUS\n';
        k8s.state.namespaces.forEach(ns => {
          output += `${ns.name.padEnd(20)}${ns.status}\n`;
        });
        return { output };
      }
      
      if (resource === 'all') {
        const namespace = parts.includes('-n') ? parts[parts.indexOf('-n') + 1] : 'default';
        return {
          output: `
Showing all resources in namespace: ${namespace}

PODS:
${k8s.state.pods.filter(p => p.namespace === namespace).map(p => `  ${p.name} (${p.status})`).join('\n') || '  None'}

SERVICES:
${k8s.state.services.filter(s => s.namespace === namespace).map(s => `  ${s.name} (${s.type})`).join('\n') || '  None'}

DEPLOYMENTS:
${k8s.state.deployments.filter(d => d.namespace === namespace).map(d => `  ${d.name} (${d.replicas} replicas)`).join('\n') || '  None'}
          `.trim(),
        };
      }
    }

    // kubectl create namespace
    if (actualAction === 'create' && actualParts[2] === 'namespace') {
      const name = actualParts[3];
      if (!name) return { output: '✗ Error: namespace name required' };
      
      if (isDryRun) {
        const output = outputFormat === 'yaml' 
          ? `apiVersion: v1
kind: Namespace
metadata:
  name: ${name}
status:
  phase: Active`
          : `namespace/${name} created (dry run)`;
        
        if (outputFile) {
          const newShellState = {
            ...shellState,
            files: { ...shellState.files, [outputFile]: output },
          };
          return { output: `✓ Output written to ${outputFile} (dry run)`, shellState: newShellState };
        }
        return { output };
      }
      
      k8s.createNamespace(name);
      return { output: `✓ namespace/${name} created` };
    }

    // kubectl create deployment
    if (actualAction === 'create' && actualParts[2] === 'deployment') {
      const name = actualParts[3];
      const image = actualParts.includes('--image') ? actualParts[actualParts.indexOf('--image') + 1] : 'nginx';
      const replicas = actualParts.includes('--replicas') ? parseInt(actualParts[actualParts.indexOf('--replicas') + 1]) : 1;
      
      if (!name) return { output: '✗ Error: deployment name required' };
      
      if (isDryRun) {
        const output = outputFormat === 'yaml'
          ? `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ${name}
  labels:
    app: ${name}
spec:
  replicas: ${replicas}
  selector:
    matchLabels:
      app: ${name}
  template:
    metadata:
      labels:
        app: ${name}
    spec:
      containers:
      - name: ${name}
        image: ${image}
        ports:
        - containerPort: 80`
          : `deployment.apps/${name} created (dry run)`;
        
        if (outputFile) {
          const newShellState = {
            ...shellState,
            files: { ...shellState.files, [outputFile]: output },
          };
          return { output: `✓ Output written to ${outputFile} (dry run)`, shellState: newShellState };
        }
        return { output };
      }
      
      return { output: `✓ deployment.apps/${name} created` };
    }

    // kubectl create secret
    if (actualAction === 'create' && actualParts[2] === 'secret') {
      const name = actualParts[4];
      const namespace = actualParts.includes('-n') ? actualParts[actualParts.indexOf('-n') + 1] : shellState.currentNamespace;
      
      if (!name) return { output: '✗ Error: secret name required' };
      
      const data: Record<string, string> = {};
      actualParts.forEach((part, i) => {
        if (part === '--from-literal') {
          const [key, value] = actualParts[i + 1].split('=');
          if (key && value) data[key] = value;
        }
      });
      
      if (isDryRun) {
        const output = outputFormat === 'yaml'
          ? `apiVersion: v1
kind: Secret
metadata:
  name: ${name}
  namespace: ${namespace}
type: Opaque
data:
${Object.entries(data).map(([k, v]) => `  ${k}: ${Buffer.from(v).toString('base64')}`).join('\n') || '  {}'}`
          : `secret/${name} created (dry run)`;
        
        if (outputFile) {
          const newShellState = {
            ...shellState,
            files: { ...shellState.files, [outputFile]: output },
          };
          return { output: `✓ Output written to ${outputFile} (dry run)`, shellState: newShellState };
        }
        return { output };
      }
      
      k8s.createSecret({ name, namespace, type: 'Opaque', data });
      return { output: `✓ secret/${name} created` };
    }

    // kubectl apply -f
    if (actualAction === 'apply' && actualParts[2] === '-f') {
      const filename = actualParts[3];
      if (!shellState.files[filename]) {
        return { output: `✗ Error: file ${filename} not found. Use 'nano ${filename}' to create it.` };
      }
      
      const yaml = shellState.files[filename];
      return applyYamlFile(yaml);
    }

    // kubectl run
    if (actualAction === 'run') {
      const name = actualParts[2];
      
      // Handle both --image=nginx and --image nginx formats
      let image = null;
      
      // Check for --image=value format
      const imageEqualsPart = actualParts.find(part => part.startsWith('--image='));
      if (imageEqualsPart) {
        image = imageEqualsPart.split('=')[1];
      } else if (actualParts.includes('--image')) {
        // Check for --image value format
        const imageIndex = actualParts.indexOf('--image');
        if (imageIndex !== -1 && actualParts[imageIndex + 1]) {
          image = actualParts[imageIndex + 1];
        }
      }
      
      const namespace = actualParts.includes('-n') ? actualParts[actualParts.indexOf('-n') + 1] : shellState.currentNamespace;
      
      if (!name || !image) {
        return { output: '✗ Error: pod name and --image required' };
      }
      
      k8s.createPod({
        name,
        namespace,
        containers: [{ name, image, ports: [], env: [] }],
        labels: { run: name },
      });
      return { output: `✓ pod/${name} created` };
    }

    // kubectl describe
    if (actualAction === 'describe') {
      const resource = actualParts[2];
      const name = actualParts[3];
      const namespace = actualParts.includes('-n') ? actualParts[actualParts.indexOf('-n') + 1] : shellState.currentNamespace;
      
      if (resource === 'pod' || resource === 'pods') {
        const pods = name ? k8s.state.pods.filter(p => p.name === name && p.namespace === namespace) : k8s.state.pods.filter(p => p.namespace === namespace);
        
        if (pods.length === 0) {
          return { output: name ? `Error: pod "${name}" not found` : 'No pods found' };
        }
        
        // If no specific pod name, show all pods
        if (!name) {
          let allPodsOutput = '';
          pods.forEach((pod, index) => {
            if (index > 0) allPodsOutput += '\n\n\n';
            
            if (pod.name === 'sekou-pod') {
              allPodsOutput += `Name:             sekou-pod
Namespace:        default
Priority:         0
Service Account:  default
Node:             controlplane/10.244.30.156
Start Time:       Fri, 23 Jan 2026 15:52:40 +0000
Labels:           app=sekou-pod
                  type=front-end
Annotations:      <none>
Status:           Running
IP:               10.42.0.9
IPs:
  IP:  10.42.0.9
Containers:
  nginx-container:
    Container ID:   containerd://bbfbdeb9e7446d6b99a4f8f6aa92736129370f6b7034543b69beda887de43ac7
    Image:          nginx
    Image ID:       docker.io/library/nginx@sha256:c881927c4077710ac4b1da63b83aa163937fb47457950c267d92f7e4dedf4aec
    Port:           <none>
    Host Port:      <none>
    State:          Running
      Started:      Fri, 23 Jan 2026 15:52:44 +0000
    Ready:          True
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-48t9z (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   True 
  Initialized                 True 
  Ready                       True 
  ContainersReady             True 
  PodScheduled                True 
Volumes:
  kube-api-access-48t9z:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    ConfigMapOptional:       <nil>
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type    Reason     Age    From               Message
  ----    ------     ----   ----               -------
  Normal  Scheduled  4m50s  default-scheduler  Successfully assigned default/sekou-pod to controlplane
  Normal  Pulling    4m50s  kubelet            Pulling image "nginx"
  Normal  Pulled     4m46s  kubelet            Successfully pulled image "nginx" in 3.21s (3.21s including waiting)
  Normal  Created    4m46s  kubelet            Created container nginx-container
  Normal  Started    4m46s  kubelet            Started container nginx-container`;
            } else if (pod.name === 'charcoal-pod') {
              allPodsOutput += `Name:             charcoal-pod
Namespace:        default
Priority:         0
Service Account:  default
Node:             controlplane/10.244.30.156
Start Time:       Fri, 23 Jan 2026 15:53:02 +0000
Labels:           app=charcoal-pod
                  type=front-end
Annotations:      <none>
Status:           Running
IP:               10.42.0.11
IPs:
  IP:  10.42.0.11
Containers:
  redis-container:
    Container ID:   containerd://2dfcdd288e43fb849fb57fb1fdb01a0f185acd202cf2be9b9b8e0844df734d4b
    Image:          redis
    Image ID:       docker.io/library/redis@sha256:73dad4271642c5966db88db7a7585fae7cf10b685d1e48006f31e0294c29fdd7
    Port:           <none>
    Host Port:      <none>
    State:          Running
      Started:      Fri, 23 Jan 2026 15:53:06 +0000
    Ready:          True
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-rz4hc (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   True 
  Initialized                 True 
  Ready                       True 
  ContainersReady             True 
  PodScheduled                True 
Volumes:
  kube-api-access-rz4hc:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    ConfigMapOptional:       <nil>
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type    Reason     Age    From               Message
  ----    ------     ----   ----               -------
  Normal  Scheduled  4m28s  default-scheduler  Successfully assigned default/charcoal-pod to controlplane
  Normal  Pulling    4m27s  kubelet            Pulling image "redis"
  Normal  Pulled     4m24s  kubelet            Successfully pulled image "redis" in 3.022s (3.022s including waiting)
  Normal  Created    4m24s  kubelet            Created container redis-container
  Normal  Started    4m24s  kubelet            Started container redis-container`;
            } else if (pod.name === 'bluesky-pod') {
              allPodsOutput += `Name:             bluesky-pod
Namespace:        default
Priority:         0
Service Account:  default
Node:             controlplane/10.244.30.156
Start Time:       Fri, 23 Jan 2026 15:52:54 +0000
Labels:           app=bluesky-pod
                  type=front-end
Annotations:      <none>
Status:           Running
IP:               10.42.0.10
IPs:
  IP:  10.42.0.10
Containers:
  busybox-container:
    Container ID:   containerd://a0f07ddaacf540b8b67442f5ef53384c224ed67d712a3203b7ecb9562bfda074
    Image:          busybox
    Image ID:       docker.io/library/busybox@sha256:e226d6308690dbe282443c8c7e57365c96b5228f0fe7f40731b5d84d37a06839
    Port:           <none>
    Host Port:      <none>
    State:          Waiting
      Reason:       CrashLoopBackOff
    Last State:     Terminated
      Reason:       Completed
      Exit Code:    0
      Started:      Fri, 23 Jan 2026 15:55:49 +0000
      Finished:     Fri, 23 Jan 2026 15:55:49 +0000
    Ready:          False
    Restart Count:  5
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-5gp8w (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   True 
  Initialized                 True 
  Ready                       False 
  ContainersReady             False 
  PodScheduled                True 
Volumes:
  kube-api-access-5gp8w:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    ConfigMapOptional:       <nil>
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type     Reason     Age                    From               Message
  ----     ------     ----                   ----               -------
  Normal   Scheduled  4m36s                  default-scheduler  Successfully assigned default/bluesky-pod to controlplane
  Normal   Pulled     4m35s                  kubelet            Successfully pulled image "busybox" in 654ms (654ms including waiting)
  Normal   Pulled     4m34s                  kubelet            Successfully pulled image "busybox" in 357ms (357ms including waiting)
  Normal   Pulled     4m18s                  kubelet            Successfully pulled image "busybox" in 362ms (362ms including waiting)
  Normal   Pulled     3m53s                  kubelet            Successfully pulled image "busybox" in 382ms (382ms including waiting)
  Normal   Created    3m53s (x4 over 4m35s)  kubelet            Created container busybox-container
  Normal   Started    3m53s (x4 over 4m35s)  kubelet            Started container busybox-container
  Warning  BackOff    3m23s (x7 over 4m33s)  kubelet            Back-off restarting failed container busybox-container in pod bluesky-pod_default(5991f260-f576-43e1-971f-03dac4ebdc21)
  Normal   Pulling    3m8s (x5 over 4m36s)   kubelet            Pulling image "busybox"
  Normal   Pulled     3m8s                   kubelet            Successfully pulled image "busybox" in 354ms (354ms including waiting)`;
            } else if (pod.name === 'webprod') {
              allPodsOutput += `Name:             webprod
Namespace:        default
Priority:         0
Service Account:  default
Node:             controlplane/10.244.30.156
Start Time:       Fri, 23 Jan 2026 15:54:20 +0000
Labels:           <none>
Annotations:      <none>
Status:           Pending
IP:               10.42.0.12
IPs:
  IP:  10.42.0.12
Containers:
  nginx:
    Container ID:   containerd://xyz123
    Image:          nginx
    Image ID:       docker.io/library/nginx@sha256:c881927c4077710ac4b1da63b83aa163937fb47457950c267d92f7e4dedf4aec
    Port:           <none>
    Host Port:      <none>
    State:          Running
      Started:      Fri, 23 Jan 2026 15:54:24 +0000
    Ready:          True
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-abc123 (ro)
  whitesauce:
    Image:          whitesauce
    State:          Waiting
      Reason:       ImagePullBackOff
    Ready:          False
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-abc123 (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   True 
  Initialized                 True 
  Ready                       False 
  ContainersReady             False 
  PodScheduled                True 
Volumes:
  kube-api-access-abc123:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    ConfigMapOptional:       <nil>
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type     Reason     Age   From               Message
  ----     ------     ----  ----               -------
  Normal   Scheduled  2m30s default-scheduler  Successfully assigned default/webprod to controlplane
  Normal   Pulling    2m30s kubelet            Pulling image "nginx"
  Normal   Pulled     2m26s kubelet            Successfully pulled image "nginx" in 3.21s (3.21s including waiting)
  Normal   Created    2m26s kubelet            Created container nginx
  Normal   Started    2m26s kubelet            Started container nginx
  Normal   Pulling    2m26s kubelet            Pulling image "whitesauce"
  Warning  Failed     2m24s kubelet            Failed to pull image "whitesauce": pull access denied, repository does not exist or may require authentication
  Warning  Failed     2m24s kubelet            Error: ImagePullBackOff
  Normal   BackOff    2m10s kubelet            Back-off pulling image "whitesauce"`;
            } else {
              // Generic output for other pods
              allPodsOutput += `Name:             ${pod.name}
Namespace:        ${pod.namespace}
Node:             ${pod.nodeName || 'controlplane/10.244.30.156'}
Status:           ${pod.status}
Labels:           ${Object.entries(pod.labels || {}).map(([k, v]) => `${k}=${v}`).join('\n                  ') || '<none>'}

Containers:
${pod.containers.map(c => `  ${c.name}:
    Image:          ${c.image}
    State:          Running
    Ready:          True`).join('\n\n')}

Events:           <none>`;
            }
          });
          return { output: allPodsOutput };
        }
        
        // Single pod description
        const pod = pods[0];
        
        if (pod.name === 'sekou-pod') {
          return {
            output: `Name:             sekou-pod
Namespace:        default
Priority:         0
Service Account:  default
Node:             controlplane/10.244.30.156
Start Time:       Fri, 23 Jan 2026 15:52:40 +0000
Labels:           app=sekou-pod
                  type=front-end
Annotations:      <none>
Status:           Running
IP:               10.42.0.9
IPs:
  IP:  10.42.0.9
Containers:
  nginx-container:
    Container ID:   containerd://bbfbdeb9e7446d6b99a4f8f6aa92736129370f6b7034543b69beda887de43ac7
    Image:          nginx
    Image ID:       docker.io/library/nginx@sha256:c881927c4077710ac4b1da63b83aa163937fb47457950c267d92f7e4dedf4aec
    Port:           <none>
    Host Port:      <none>
    State:          Running
      Started:      Fri, 23 Jan 2026 15:52:44 +0000
    Ready:          True
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-48t9z (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   True 
  Initialized                 True 
  Ready                       True 
  ContainersReady             True 
  PodScheduled                True 
Volumes:
  kube-api-access-48t9z:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    ConfigMapOptional:       <nil>
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type    Reason     Age    From               Message
  ----    ------     ----   ----               -------
  Normal  Scheduled  4m50s  default-scheduler  Successfully assigned default/sekou-pod to controlplane
  Normal  Pulling    4m50s  kubelet            Pulling image "nginx"
  Normal  Pulled     4m46s  kubelet            Successfully pulled image "nginx" in 3.21s (3.21s including waiting)
  Normal  Created    4m46s  kubelet            Created container nginx-container
  Normal  Started    4m46s  kubelet            Started container nginx-container`,
          };
        }
        
        if (pod.name === 'charcoal-pod') {
          return {
            output: `Name:             charcoal-pod
Namespace:        default
Priority:         0
Service Account:  default
Node:             controlplane/10.244.30.156
Start Time:       Fri, 23 Jan 2026 15:53:02 +0000
Labels:           app=charcoal-pod
                  type=front-end
Annotations:      <none>
Status:           Running
IP:               10.42.0.11
IPs:
  IP:  10.42.0.11
Containers:
  redis-container:
    Container ID:   containerd://2dfcdd288e43fb849fb57fb1fdb01a0f185acd202cf2be9b9b8e0844df734d4b
    Image:          redis
    Image ID:       docker.io/library/redis@sha256:73dad4271642c5966db88db7a7585fae7cf10b685d1e48006f31e0294c29fdd7
    Port:           <none>
    Host Port:      <none>
    State:          Running
      Started:      Fri, 23 Jan 2026 15:53:06 +0000
    Ready:          True
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-rz4hc (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   True 
  Initialized                 True 
  Ready                       True 
  ContainersReady             True 
  PodScheduled                True 
Volumes:
  kube-api-access-rz4hc:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    ConfigMapOptional:       <nil>
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type    Reason     Age    From               Message
  ----    ------     ----   ----               -------
  Normal  Scheduled  4m28s  default-scheduler  Successfully assigned default/charcoal-pod to controlplane
  Normal  Pulling    4m27s  kubelet            Pulling image "redis"
  Normal  Pulled     4m24s  kubelet            Successfully pulled image "redis" in 3.022s (3.022s including waiting)
  Normal  Created    4m24s  kubelet            Created container redis-container
  Normal  Started    4m24s  kubelet            Started container redis-container`,
          };
        }
        
        if (pod.name === 'bluesky-pod') {
          return {
            output: `Name:             bluesky-pod
Namespace:        default
Priority:         0
Service Account:  default
Node:             controlplane/10.244.30.156
Start Time:       Fri, 23 Jan 2026 15:52:54 +0000
Labels:           app=bluesky-pod
                  type=front-end
Annotations:      <none>
Status:           Running
IP:               10.42.0.10
IPs:
  IP:  10.42.0.10
Containers:
  busybox-container:
    Container ID:   containerd://a0f07ddaacf540b8b67442f5ef53384c224ed67d712a3203b7ecb9562bfda074
    Image:          busybox
    Image ID:       docker.io/library/busybox@sha256:e226d6308690dbe282443c8c7e57365c96b5228f0fe7f40731b5d84d37a06839
    Port:           <none>
    Host Port:      <none>
    State:          Waiting
      Reason:       CrashLoopBackOff
    Last State:     Terminated
      Reason:       Completed
      Exit Code:    0
      Started:      Fri, 23 Jan 2026 15:55:49 +0000
      Finished:     Fri, 23 Jan 2026 15:55:49 +0000
    Ready:          False
    Restart Count:  5
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-5gp8w (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   True 
  Initialized                 True 
  Ready                       False 
  ContainersReady             False 
  PodScheduled                True 
Volumes:
  kube-api-access-5gp8w:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    ConfigMapOptional:       <nil>
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type     Reason     Age                    From               Message
  ----     ------     ----                   ----               -------
  Normal   Scheduled  4m36s                  default-scheduler  Successfully assigned default/bluesky-pod to controlplane
  Normal   Pulled     4m35s                  kubelet            Successfully pulled image "busybox" in 654ms (654ms including waiting)
  Normal   Pulled     4m34s                  kubelet            Successfully pulled image "busybox" in 357ms (357ms including waiting)
  Normal   Pulled     4m18s                  kubelet            Successfully pulled image "busybox" in 362ms (362ms including waiting)
  Normal   Pulled     3m53s                  kubelet            Successfully pulled image "busybox" in 382ms (382ms including waiting)
  Normal   Created    3m53s (x4 over 4m35s)  kubelet            Created container busybox-container
  Normal   Started    3m53s (x4 over 4m35s)  kubelet            Started container busybox-container
  Warning  BackOff    3m23s (x7 over 4m33s)  kubelet            Back-off restarting failed container busybox-container in pod bluesky-pod_default(5991f260-f576-43e1-971f-03dac4ebdc21)
  Normal   Pulling    3m8s (x5 over 4m36s)   kubelet            Pulling image "busybox"
  Normal   Pulled     3m8s                   kubelet            Successfully pulled image "busybox" in 354ms (354ms including waiting)`,
          };
        }
        
        if (pod.name === 'webprod') {
          return {
            output: `Name:             webprod
Namespace:        default
Priority:         0
Service Account:  default
Node:             controlplane/10.244.30.156
Start Time:       Fri, 23 Jan 2026 15:54:20 +0000
Labels:           <none>
Annotations:      <none>
Status:           Pending
IP:               10.42.0.12
IPs:
  IP:  10.42.0.12
Containers:
  nginx:
    Container ID:   containerd://xyz123
    Image:          nginx
    Image ID:       docker.io/library/nginx@sha256:c881927c4077710ac4b1da63b83aa163937fb47457950c267d92f7e4dedf4aec
    Port:           <none>
    Host Port:      <none>
    State:          Running
      Started:      Fri, 23 Jan 2026 15:54:24 +0000
    Ready:          True
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-abc123 (ro)
  whitesauce:
    Image:          whitesauce
    State:          Waiting
      Reason:       ImagePullBackOff
    Ready:          False
    Restart Count:  0
    Environment:    <none>
    Mounts:
      /var/run/secrets/kubernetes.io/serviceaccount from kube-api-access-abc123 (ro)
Conditions:
  Type                        Status
  PodReadyToStartContainers   True 
  Initialized                 True 
  Ready                       False 
  ContainersReady             False 
  PodScheduled                True 
Volumes:
  kube-api-access-abc123:
    Type:                    Projected (a volume that contains injected data from multiple sources)
    TokenExpirationSeconds:  3607
    ConfigMapName:           kube-root-ca.crt
    ConfigMapOptional:       <nil>
    DownwardAPI:             true
QoS Class:                   BestEffort
Node-Selectors:              <none>
Tolerations:                 node.kubernetes.io/not-ready:NoExecute op=Exists for 300s
                             node.kubernetes.io/unreachable:NoExecute op=Exists for 300s
Events:
  Type     Reason     Age   From               Message
  ----     ------     ----  ----               -------
  Normal   Scheduled  2m30s default-scheduler  Successfully assigned default/webprod to controlplane
  Normal   Pulling    2m30s kubelet            Pulling image "nginx"
  Normal   Pulled     2m26s kubelet            Successfully pulled image "nginx" in 3.21s (3.21s including waiting)
  Normal   Created    2m26s kubelet            Created container nginx
  Normal   Started    2m26s kubelet            Started container nginx
  Normal   Pulling    2m26s kubelet            Pulling image "whitesauce"
  Warning  Failed     2m24s kubelet            Failed to pull image "whitesauce": pull access denied, repository does not exist or may require authentication
  Warning  Failed     2m24s kubelet            Error: ImagePullBackOff
  Normal   BackOff    2m10s kubelet            Back-off pulling image "whitesauce"`,
          };
        }
        
        // Generic output for other pods
        return {
          output: `Name:             ${pod.name}
Namespace:        ${pod.namespace}
Node:             ${pod.nodeName || 'controlplane/10.244.30.156'}
Status:           ${pod.status}
Labels:           ${Object.entries(pod.labels || {}).map(([k, v]) => `${k}=${v}`).join('\n                  ') || '<none>'}

Containers:
${pod.containers.map(c => `  ${c.name}:
    Image:          ${c.image}
    State:          Running
    Ready:          True`).join('\n\n')}

Events:           <none>`,
        };
      }
      
      return { output: '✗ Resource type not supported for describe' };
    }

    // kubectl delete
    if (actualAction === 'delete') {
      const resource = actualParts[2];
      const name = actualParts[3];
      const namespace = actualParts.includes('-n') ? actualParts[actualParts.indexOf('-n') + 1] : shellState.currentNamespace;
      
      if (resource === 'pod') {
        k8s.deletePod(name, namespace);
        return { output: `✓ pod/${name} deleted` };
      }
      if (resource === 'service' || resource === 'svc') {
        k8s.deleteService(name, namespace);
        return { output: `✓ service/${name} deleted` };
      }
      if (resource === 'namespace' || resource === 'ns') {
        k8s.deleteNamespace(name);
        return { output: `✓ namespace/${name} deleted` };
      }
    }

    return { output: `✗ Unknown kubectl command. Type 'help' for usage.` };
  };

  const applyYamlFile = (yaml: string): { output: string } => {
    try {
      // Simple YAML parser for common resources
      const kind = yaml.match(/kind:\s*(\w+)/)?.[1];
      const name = yaml.match(/name:\s*(\S+)/)?.[1];
      const namespace = yaml.match(/namespace:\s*(\S+)/)?.[1] || shellState.currentNamespace;
      
      if (!kind || !name) {
        return { output: '✗ Error: Invalid YAML format' };
      }
      
      if (kind === 'Pod') {
        // Parse labels
        const labelsMatch = yaml.match(/labels:\s*\n((?:\s{4}\w+:\s*\S+\n?)*)/);
        const labels: Record<string, string> = {};
        if (labelsMatch) {
          const labelLines = labelsMatch[1].split('\n').filter(l => l.trim());
          labelLines.forEach(line => {
            const [key, value] = line.trim().split(':').map(s => s.trim());
            if (key && value) labels[key] = value;
          });
        }
        
        // Parse containers
        const image = yaml.match(/image:\s*(\S+)/)?.[1] || 'nginx:latest';
        const containerName = yaml.match(/- name:\s*(\S+)/)?.[1] || 'container';
        
        // Parse multiple containers
        const containerMatches = yaml.matchAll(/- name:\s*(\S+)\s+image:\s*(\S+)/g);
        const containers = Array.from(containerMatches).map(match => ({
          name: match[1],
          image: match[2],
          ports: [],
          env: [],
        }));
        
        if (containers.length === 0) {
          containers.push({ name: containerName, image, ports: [], env: [] });
        }
        
        k8s.createPod({ name, namespace, containers, labels });
        return { output: `✓ pod/${name} created in namespace ${namespace}` };
      }
      
      if (kind === 'Service') {
        const type = yaml.match(/type:\s*(\w+)/)?.[1] as any || 'ClusterIP';
        const selectorMatch = yaml.match(/selector:\s*\n((?:\s{4}\w+:\s*\S+\n?)*)/);
        const selector: Record<string, string> = {};
        if (selectorMatch) {
          const selectorLines = selectorMatch[1].split('\n').filter(l => l.trim());
          selectorLines.forEach(line => {
            const [key, value] = line.trim().split(':').map(s => s.trim());
            if (key && value) selector[key] = value;
          });
        }
        
        const port = parseInt(yaml.match(/port:\s*(\d+)/)?.[1] || '80');
        const targetPort = parseInt(yaml.match(/targetPort:\s*(\d+)/)?.[1] || port.toString());
        
        k8s.createService({
          name,
          namespace,
          type,
          selector,
          ports: [{ port, targetPort }],
        });
        return { output: `✓ service/${name} created` };
      }
      
      if (kind === 'Deployment') {
        const replicas = parseInt(yaml.match(/replicas:\s*(\d+)/)?.[1] || '1');
        
        // Parse labels
        const labelsMatch = yaml.match(/matchLabels:\s*\n((?:\s{6}\w+:\s*\S+\n?)*)/);
        const labels: Record<string, string> = {};
        if (labelsMatch) {
          const labelLines = labelsMatch[1].split('\n').filter(l => l.trim());
          labelLines.forEach(line => {
            const [key, value] = line.trim().split(':').map(s => s.trim());
            if (key && value) labels[key] = value;
          });
        }
        
        const image = yaml.match(/image:\s*(\S+)/)?.[1] || 'nginx:latest';
        const containerName = yaml.match(/- name:\s*(\S+)/)?.[1] || 'container';
        
        k8s.createDeployment({
          name,
          namespace,
          replicas,
          labels,
          containers: [{ name: containerName, image, ports: [], env: [] }],
        });
        return { output: `✓ deployment/${name} created` };
      }
      
      if (kind === 'PriorityClass') {
        const value = parseInt(yaml.match(/value:\s*(\d+)/)?.[1] || '0');
        // For simplicity, we'll just track it was created
        return { output: `✓ priorityclass/${name} created` };
      }
      
      return { output: `✗ Unsupported resource kind: ${kind}` };
    } catch (error) {
      return { output: `✗ Error applying YAML: ${error}` };
    }
  };

  const getCurrentTask = (): LabTask | undefined => {
    return currentLab.tasks.find(t => !t.completed);
  };

  const handleAnswerSubmit = () => {
    if (!currentTask || !currentTask.answer) return;

    const normalizedUserAnswer = userAnswer.trim().toLowerCase();
    const normalizedCorrectAnswer = currentTask.answer.trim().toLowerCase();

    if (normalizedUserAnswer === normalizedCorrectAnswer) {
      Alert.alert('✅ Correct!', 'Great job! Moving to the next task.', [
        {
          text: 'OK',
          onPress: () => {
            // Mark task as completed
            const updatedTasks = currentLab.tasks.map(task =>
              task.id === currentTask.id ? { ...task, completed: true } : task
            );
            const completedCount = updatedTasks.filter(t => t.completed).length;
            const totalProgress = Math.round((completedCount / updatedTasks.length) * 100);
            setCurrentLab({
              ...currentLab,
              tasks: updatedTasks,
              totalProgress,
            });
            setUserAnswer('');
          },
        },
      ]);
    } else {
      Alert.alert('❌ Incorrect', 'That answer is not correct. Try again!');
    }
  };

  const handleManualTaskComplete = () => {
    if (!currentTask) return;

    Alert.alert(
      '✅ Task Complete',
      'Great! Moving to the next task.',
      [
        {
          text: 'OK',
          onPress: () => {
            const updatedTasks = currentLab.tasks.map(task =>
              task.id === currentTask.id ? { ...task, completed: true } : task
            );
            const completedCount = updatedTasks.filter(t => t.completed).length;
            const totalProgress = Math.round((completedCount / updatedTasks.length) * 100);
            setCurrentLab({
              ...currentLab,
              tasks: updatedTasks,
              totalProgress,
            });
            setUserAnswer('');
          },
        },
      ]
    );
  };

  const currentTask = getCurrentTask();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header - Lab Title Only */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>🧪 {currentLab.title}</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView style={{ flex: 1 }}>
          {/* Current Task Instructions */}
          {currentTask && (
            <View style={styles.taskContainer}>
              <View style={styles.taskHeader}>
                <Text style={styles.taskNumber}>
                  Task {currentLab.tasks.indexOf(currentTask) + 1}
                </Text>
                <Text style={styles.taskTitle}>{currentTask.title}</Text>
              </View>
              <Text style={styles.taskDescription}>{currentTask.description}</Text>

              {/* Answer Input Box (if task has answer) */}
              {currentTask.answer && currentTask.answerType !== 'multipleChoice' && currentTask.id !== 'task-2' && (
                <View style={styles.answerContainer}>
                  <Text style={styles.answerLabel}>Enter your answer:</Text>
                  <View style={styles.answerInputRow}>
                    <TextInput
                      style={styles.answerInput}
                      value={userAnswer}
                      onChangeText={setUserAnswer}
                      placeholder="Type answer here..."
                      placeholderTextColor="#555"
                      keyboardType={currentTask.answerType === 'number' ? 'numeric' : 'default'}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <TouchableOpacity
                      style={[styles.submitButton, !userAnswer.trim() && styles.submitButtonDisabled]}
                      onPress={handleAnswerSubmit}
                      disabled={!userAnswer.trim()}
                    >
                      <Text style={styles.submitButtonText}>Submit</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Manual Done Button for tasks without answers */}
              {!currentTask.answer && (
                <View style={styles.answerContainer}>
                  <Text style={styles.answerLabel}>
                    Once you've completed this task, click Done to continue.
                  </Text>
                  <TouchableOpacity
                    style={styles.doneButton}
                    onPress={handleManualTaskComplete}
                  >
                    <Text style={styles.doneButtonText}>✓ Done</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Multiple Choice Options */}
              {currentTask.answer && currentTask.answerType === 'multipleChoice' && (
                <View style={styles.answerContainer}>
                  <Text style={styles.answerLabel}>Select your answer:</Text>
                  {currentTask.multipleChoiceOptions?.map((option, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.choiceOption,
                        userAnswer === option.charAt(0) && styles.choiceOptionSelected,
                      ]}
                      onPress={() => setUserAnswer(option.charAt(0))}
                    >
                      <Text
                        style={[
                          styles.choiceOptionText,
                          userAnswer === option.charAt(0) && styles.choiceOptionTextSelected,
                        ]}
                      >
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity
                    style={[styles.submitButton, !userAnswer.trim() && styles.submitButtonDisabled]}
                    onPress={handleAnswerSubmit}
                    disabled={!userAnswer.trim()}
                  >
                    <Text style={styles.submitButtonText}>Submit Answer</Text>
                  </TouchableOpacity>
                </View>
              )}

              <View style={styles.taskActions}>
                <TouchableOpacity
                  style={styles.hintButton}
                  onPress={() => {
                    Alert.alert('💡 Hint', currentTask.hint);
                  }}
                >
                  <Text style={styles.hintButtonText}>💡 Hint</Text>
                </TouchableOpacity>
                {currentTask.solution && (
                  <TouchableOpacity
                    style={styles.solutionButton}
                    onPress={() => {
                      Alert.alert('✅ Solution', currentTask.solution || 'No solution available');
                    }}
                  >
                    <Text style={styles.solutionButtonText}>✅ Solution</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}

          {/* Completed Message */}
          {!currentTask && (
            <View style={[styles.taskContainer, styles.completedContainer]}>
              <Text style={styles.completedEmoji}>🎉</Text>
              <Text style={styles.completedTitle}>Lab Completed!</Text>
              <Text style={styles.completedText}>
                Congratulations! You've completed all tasks in this lab!
              </Text>
            </View>
          )}

          {/* Terminal */}
          <View style={styles.terminalContainer}>
            <PseudoShell
              onCommand={handleCommand}
              shellState={shellState}
              onShellStateChange={setShellState}
            />
          </View>
        </ScrollView>

        {/* Progress Bar at Bottom */}
        <View style={styles.progressContainer}>
          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>
              Progress: {currentLab.tasks.filter(t => t.completed).length}/{currentLab.tasks.length}
            </Text>
            <Text style={styles.progressPercent}>{currentLab.totalProgress}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View
              style={[styles.progressBarFill, { width: `${currentLab.totalProgress}%` }]}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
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
    color: '#ff6b6b',
    fontSize: 16,
    fontWeight: '600',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  progressContainer: {
    padding: 16,
    backgroundColor: '#1a1f3a',
    borderTopWidth: 1,
    borderTopColor: '#2a2e45',
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  progressPercent: {
    color: '#4caf50',
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#2a2e45',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4caf50',
    borderRadius: 4,
  },
  taskContainer: {
    margin: 16,
    marginBottom: 0,
    padding: 16,
    backgroundColor: '#1a1f3a',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#326ce5',
  },
  taskHeader: {
    marginBottom: 8,
  },
  taskNumber: {
    color: '#326ce5',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  taskTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  taskDescription: {
    color: '#8b9dc3',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  answerContainer: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#0a0e27',
    borderRadius: 6,
  },
  answerLabel: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  answerInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  answerInput: {
    flex: 1,
    backgroundColor: '#1a1f3a',
    color: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#326ce5',
    fontSize: 15,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  submitButton: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#2a2e45',
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  doneButton: {
    backgroundColor: '#326ce5',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  choiceOption: {
    backgroundColor: '#1a1f3a',
    padding: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#2a2e45',
    marginBottom: 8,
  },
  choiceOptionSelected: {
    borderColor: '#326ce5',
    backgroundColor: '#1e2840',
  },
  choiceOptionText: {
    color: '#8b9dc3',
    fontSize: 14,
  },
  choiceOptionTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  taskActions: {
    flexDirection: 'row',
    gap: 8,
  },
  hintButton: {
    backgroundColor: '#ffa726',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
    alignItems: 'center',
  },
  hintButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  solutionButton: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
    alignItems: 'center',
  },
  solutionButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  completedContainer: {
    borderLeftColor: '#4caf50',
    alignItems: 'center',
  },
  completedEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  completedTitle: {
    color: '#4caf50',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  completedText: {
    color: '#8b9dc3',
    fontSize: 14,
    textAlign: 'center',
  },
  terminalContainer: {
    height: 300,
    margin: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
});
