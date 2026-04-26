import {
  ClusterState,
  Node,
  Pod,
  Service,
  Deployment,
  ReplicaSet,
  Namespace,
  Secret,
  PriorityClass,
  Scheduler,
  ContainerSpec,
  Toleration,
} from '../types';

class KubernetesSimulator {
  private state: ClusterState = {
    nodes: [],
    pods: [],
    services: [],
    deployments: [],
    replicaSets: [],
    namespaces: [],
    secrets: [],
    priorityClasses: [],
    schedulers: [],
  };

  constructor() {
    this.initializeCluster();
  }

  private initializeCluster(): void {
    // Create default namespaces
    this.state.namespaces = [
      {
        id: 'ns-1',
        name: 'default',
        status: 'Active',
        labels: {},
      },
      {
        id: 'ns-2',
        name: 'kube-system',
        status: 'Active',
        labels: {},
      },
      {
        id: 'ns-3',
        name: 'kube-public',
        status: 'Active',
        labels: {},
      },
    ];

    // Create default nodes
    this.state.nodes = [
      {
        id: 'node-1',
        name: 'node-master',
        status: 'Ready',
        roles: ['control-plane', 'master'],
        capacity: { cpu: '4', memory: '8Gi' },
        allocatable: { cpu: '3.8', memory: '7.5Gi' },
        taints: [
          {
            key: 'node-role.kubernetes.io/control-plane',
            value: '',
            effect: 'NoSchedule',
          },
        ],
        labels: {
          'kubernetes.io/hostname': 'node-master',
          'node-role.kubernetes.io/control-plane': '',
        },
      },
      {
        id: 'node-2',
        name: 'node-worker-1',
        status: 'Ready',
        roles: ['worker'],
        capacity: { cpu: '2', memory: '4Gi' },
        allocatable: { cpu: '1.9', memory: '3.7Gi' },
        taints: [],
        labels: {
          'kubernetes.io/hostname': 'node-worker-1',
          'node-role.kubernetes.io/worker': '',
        },
      },
      {
        id: 'node-3',
        name: 'node-worker-2',
        status: 'Ready',
        roles: ['worker'],
        capacity: { cpu: '2', memory: '4Gi' },
        allocatable: { cpu: '1.9', memory: '3.7Gi' },
        taints: [],
        labels: {
          'kubernetes.io/hostname': 'node-worker-2',
          'node-role.kubernetes.io/worker': '',
        },
      },
    ];

    // Create default schedulers
    this.state.schedulers = [
      {
        id: 'sched-1',
        name: 'default-scheduler',
        enabled: true,
      },
    ];

    // Create default priority classes
    this.state.priorityClasses = [
      {
        id: 'pc-1',
        name: 'system-cluster-critical',
        value: 2000000000,
        globalDefault: false,
        description: 'Used for system critical pods',
      },
      {
        id: 'pc-2',
        name: 'system-node-critical',
        value: 2000001000,
        globalDefault: false,
        description: 'Used for node critical pods',
      },
    ];

    // Create Lab 1 pre-configured pods
    this.state.pods = [
      {
        id: 'pod-sekou',
        name: 'sekou-pod',
        namespace: 'default',
        status: 'Running',
        nodeName: 'controlplane',
        labels: {
          app: 'sekou-pod',
          type: 'front-end',
        },
        containers: [
          {
            name: 'nginx-container',
            image: 'nginx',
            ports: [],
            env: [],
          },
        ],
      },
      {
        id: 'pod-bluesky',
        name: 'bluesky-pod',
        namespace: 'default',
        status: 'Running',
        nodeName: 'controlplane',
        labels: {
          app: 'bluesky-pod',
          type: 'front-end',
        },
        containers: [
          {
            name: 'busybox-container',
            image: 'busybox',
            ports: [],
            env: [],
          },
        ],
      },
      {
        id: 'pod-charcoal',
        name: 'charcoal-pod',
        namespace: 'default',
        status: 'Running',
        nodeName: 'controlplane',
        labels: {
          app: 'charcoal-pod',
          type: 'front-end',
        },
        containers: [
          {
            name: 'redis-container',
            image: 'redis',
            ports: [],
            env: [],
          },
        ],
      },
      {
        id: 'pod-webprod',
        name: 'webprod',
        namespace: 'default',
        status: 'Pending',
        nodeName: 'controlplane',
        labels: {},
        containers: [
          {
            name: 'nginx',
            image: 'nginx',
            ports: [],
            env: [],
          },
          {
            name: 'whitesauce',
            image: 'whitesauce',
            ports: [],
            env: [],
          },
        ],
      },
    ];
  }

  // Namespace operations
  createNamespace(name: string, labels: Record<string, string> = {}): Namespace {
    const namespace: Namespace = {
      id: `ns-${Date.now()}`,
      name,
      status: 'Active',
      labels,
    };
    this.state.namespaces.push(namespace);
    return namespace;
  }

  listNamespaces(): Namespace[] {
    return [...this.state.namespaces];
  }

  deleteNamespace(name: string): boolean {
    const index = this.state.namespaces.findIndex(ns => ns.name === name);
    if (index !== -1) {
      this.state.namespaces.splice(index, 1);
      // Remove all resources in namespace
      this.state.pods = this.state.pods.filter(p => p.namespace !== name);
      this.state.services = this.state.services.filter(s => s.namespace !== name);
      this.state.deployments = this.state.deployments.filter(d => d.namespace !== name);
      return true;
    }
    return false;
  }

  // Pod operations
  createPod(params: {
    name: string;
    namespace: string;
    containers: ContainerSpec[];
    labels?: Record<string, string>;
    nodeSelector?: Record<string, string>;
    tolerations?: Toleration[];
  }): Pod {
    const pod: Pod = {
      id: `pod-${Date.now()}`,
      name: params.name,
      namespace: params.namespace,
      status: 'Pending',
      containers: params.containers,
      labels: params.labels || {},
      annotations: {},
      nodeSelector: params.nodeSelector,
      tolerations: params.tolerations || [],
      restartPolicy: 'Always',
      createdAt: new Date(),
    };

    this.state.pods.push(pod);
    this.schedulePod(pod);
    return pod;
  }

  private schedulePod(pod: Pod): void {
    // Simple scheduling logic
    const eligibleNodes = this.state.nodes.filter(node => {
      // Check node selector
      if (pod.nodeSelector) {
        for (const [key, value] of Object.entries(pod.nodeSelector)) {
          if (node.labels[key] !== value) return false;
        }
      }

      // Check taints and tolerations
      for (const taint of node.taints) {
        const tolerated = pod.tolerations.some(
          t => t.key === taint.key && t.effect === taint.effect
        );
        if (!tolerated) return false;
      }

      return node.status === 'Ready';
    });

    if (eligibleNodes.length > 0) {
      pod.nodeName = eligibleNodes[0].name;
      pod.status = 'Running';
    } else {
      pod.status = 'Pending';
    }
  }

  listPods(namespace?: string): Pod[] {
    if (namespace) {
      return this.state.pods.filter(p => p.namespace === namespace);
    }
    return [...this.state.pods];
  }

  deletePod(name: string, namespace: string): boolean {
    const index = this.state.pods.findIndex(
      p => p.name === name && p.namespace === namespace
    );
    if (index !== -1) {
      this.state.pods.splice(index, 1);
      return true;
    }
    return false;
  }

  // Service operations
  createService(params: {
    name: string;
    namespace: string;
    type: 'ClusterIP' | 'NodePort' | 'LoadBalancer';
    selector: Record<string, string>;
    ports: { port: number; targetPort: number; protocol?: 'TCP' | 'UDP' }[];
  }): Service {
    const service: Service = {
      id: `svc-${Date.now()}`,
      name: params.name,
      namespace: params.namespace,
      type: params.type,
      selector: params.selector,
      ports: params.ports.map((p, i) => ({
        name: `port-${i}`,
        port: p.port,
        targetPort: p.targetPort,
        nodePort: params.type === 'NodePort' ? 30000 + Math.floor(Math.random() * 2768) : undefined,
        protocol: p.protocol || 'TCP',
      })),
      clusterIP: this.generateClusterIP(),
    };

    this.state.services.push(service);
    return service;
  }

  private generateClusterIP(): string {
    return `10.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  }

  listServices(namespace?: string): Service[] {
    if (namespace) {
      return this.state.services.filter(s => s.namespace === namespace);
    }
    return [...this.state.services];
  }

  deleteService(name: string, namespace: string): boolean {
    const index = this.state.services.findIndex(
      s => s.name === name && s.namespace === namespace
    );
    if (index !== -1) {
      this.state.services.splice(index, 1);
      return true;
    }
    return false;
  }

  // Deployment operations
  createDeployment(params: {
    name: string;
    namespace: string;
    replicas: number;
    labels: Record<string, string>;
    containers: ContainerSpec[];
  }): Deployment {
    const deployment: Deployment = {
      id: `deploy-${Date.now()}`,
      name: params.name,
      namespace: params.namespace,
      replicas: params.replicas,
      selector: { matchLabels: params.labels },
      template: {
        metadata: { labels: params.labels },
        spec: {
          containers: params.containers,
          restartPolicy: 'Always',
        },
      },
      strategy: {
        type: 'RollingUpdate',
        rollingUpdate: { maxSurge: 1, maxUnavailable: 0 },
      },
    };

    this.state.deployments.push(deployment);
    this.createReplicaSetForDeployment(deployment);
    return deployment;
  }

  private createReplicaSetForDeployment(deployment: Deployment): void {
    const rs: ReplicaSet = {
      id: `rs-${Date.now()}`,
      name: `${deployment.name}-${Math.random().toString(36).substring(7)}`,
      namespace: deployment.namespace,
      replicas: deployment.replicas,
      selector: deployment.selector,
      template: deployment.template,
    };

    this.state.replicaSets.push(rs);

    // Create pods
    for (let i = 0; i < rs.replicas; i++) {
      this.createPod({
        name: `${rs.name}-${i}`,
        namespace: rs.namespace,
        containers: rs.template.spec.containers,
        labels: rs.template.metadata.labels,
      });
    }
  }

  listDeployments(namespace?: string): Deployment[] {
    if (namespace) {
      return this.state.deployments.filter(d => d.namespace === namespace);
    }
    return [...this.state.deployments];
  }

  scaleDeployment(name: string, namespace: string, replicas: number): boolean {
    const deployment = this.state.deployments.find(
      d => d.name === name && d.namespace === namespace
    );
    if (deployment) {
      deployment.replicas = replicas;
      // Update associated ReplicaSet and Pods
      const rs = this.state.replicaSets.find(r => r.name.startsWith(deployment.name));
      if (rs) {
        rs.replicas = replicas;
        // Simplified: recreate pods
        const podPrefix = rs.name;
        this.state.pods = this.state.pods.filter(p => !p.name.startsWith(podPrefix));
        for (let i = 0; i < replicas; i++) {
          this.createPod({
            name: `${rs.name}-${i}`,
            namespace: rs.namespace,
            containers: rs.template.spec.containers,
            labels: rs.template.metadata.labels,
          });
        }
      }
      return true;
    }
    return false;
  }

  // Secret operations
  createSecret(params: {
    name: string;
    namespace: string;
    type?: 'Opaque' | 'kubernetes.io/service-account-token' | 'kubernetes.io/dockercfg';
    data: Record<string, string>;
  }): Secret {
    const secret: Secret = {
      id: `secret-${Date.now()}`,
      name: params.name,
      namespace: params.namespace,
      type: params.type || 'Opaque',
      data: params.data,
    };

    this.state.secrets.push(secret);
    return secret;
  }

  listSecrets(namespace?: string): Secret[] {
    if (namespace) {
      return this.state.secrets.filter(s => s.namespace === namespace);
    }
    return [...this.state.secrets];
  }

  // Node operations
  addNode(params: {
    name: string;
    roles: string[];
    capacity: { cpu: string; memory: string };
  }): Node {
    const node: Node = {
      id: `node-${Date.now()}`,
      name: params.name,
      status: 'Ready',
      roles: params.roles,
      capacity: params.capacity,
      allocatable: {
        cpu: (parseFloat(params.capacity.cpu) * 0.95).toString(),
        memory: params.capacity.memory,
      },
      taints: [],
      labels: {
        'kubernetes.io/hostname': params.name,
      },
    };

    this.state.nodes.push(node);
    return node;
  }

  listNodes(): Node[] {
    return [...this.state.nodes];
  }

  taintNode(nodeName: string, taint: { key: string; value: string; effect: 'NoSchedule' | 'PreferNoSchedule' | 'NoExecute' }): boolean {
    const node = this.state.nodes.find(n => n.name === nodeName);
    if (node) {
      node.taints.push(taint);
      return true;
    }
    return false;
  }

  getState(): ClusterState {
    return { ...this.state };
  }

  setState(state: ClusterState): void {
    this.state = state;
  }

  reset(): void {
    this.state = {
      nodes: [],
      pods: [],
      services: [],
      deployments: [],
      replicaSets: [],
      namespaces: [],
      secrets: [],
      priorityClasses: [],
      schedulers: [],
    };
    this.initializeCluster();
  }
}

export default new KubernetesSimulator();
