// Docker Types
export interface Container {
  id: string;
  name: string;
  image: string;
  status: 'running' | 'stopped' | 'paused';
  ports: PortMapping[];
  env: Record<string, string>;
  volumes: VolumeMapping[];
  createdAt: Date;
  command?: string;
}

export interface Image {
  id: string;
  name: string;
  tag: string;
  size: number;
  createdAt: Date;
}

export interface PortMapping {
  hostPort: number;
  containerPort: number;
  protocol: 'tcp' | 'udp';
}

export interface VolumeMapping {
  hostPath: string;
  containerPath: string;
  mode: 'rw' | 'ro';
}

// Kubernetes Types
export interface Node {
  id: string;
  name: string;
  status: 'Ready' | 'NotReady';
  roles: string[];
  capacity: ResourceRequirements;
  allocatable: ResourceRequirements;
  taints: Taint[];
  labels: Record<string, string>;
}

export interface Pod {
  id: string;
  name: string;
  namespace: string;
  status: 'Pending' | 'Running' | 'Succeeded' | 'Failed' | 'Unknown';
  nodeName?: string;
  containers: ContainerSpec[];
  labels: Record<string, string>;
  annotations: Record<string, string>;
  nodeSelector?: Record<string, string>;
  tolerations: Toleration[];
  affinity?: Affinity;
  priorityClassName?: string;
  restartPolicy: 'Always' | 'OnFailure' | 'Never';
  createdAt: Date;
}

export interface ContainerSpec {
  name: string;
  image: string;
  ports: ContainerPort[];
  env: EnvVar[];
  resources?: ResourceRequirements;
  command?: string[];
  args?: string[];
}

export interface ContainerPort {
  name?: string;
  containerPort: number;
  protocol: 'TCP' | 'UDP';
}

export interface EnvVar {
  name: string;
  value?: string;
  valueFrom?: EnvVarSource;
}

export interface EnvVarSource {
  secretKeyRef?: {
    name: string;
    key: string;
  };
}

export interface Service {
  id: string;
  name: string;
  namespace: string;
  type: 'ClusterIP' | 'NodePort' | 'LoadBalancer';
  selector: Record<string, string>;
  ports: ServicePort[];
  clusterIP?: string;
  externalIPs?: string[];
}

export interface ServicePort {
  name?: string;
  port: number;
  targetPort: number;
  nodePort?: number;
  protocol: 'TCP' | 'UDP';
}

export interface Deployment {
  id: string;
  name: string;
  namespace: string;
  replicas: number;
  selector: LabelSelector;
  template: PodTemplateSpec;
  strategy: DeploymentStrategy;
}

export interface ReplicaSet {
  id: string;
  name: string;
  namespace: string;
  replicas: number;
  selector: LabelSelector;
  template: PodTemplateSpec;
}

export interface LabelSelector {
  matchLabels: Record<string, string>;
  matchExpressions?: LabelSelectorRequirement[];
}

export interface LabelSelectorRequirement {
  key: string;
  operator: 'In' | 'NotIn' | 'Exists' | 'DoesNotExist';
  values?: string[];
}

export interface PodTemplateSpec {
  metadata: {
    labels: Record<string, string>;
    annotations?: Record<string, string>;
  };
  spec: {
    containers: ContainerSpec[];
    nodeSelector?: Record<string, string>;
    tolerations?: Toleration[];
    affinity?: Affinity;
    priorityClassName?: string;
    restartPolicy: 'Always' | 'OnFailure' | 'Never';
  };
}

export interface DeploymentStrategy {
  type: 'RollingUpdate' | 'Recreate';
  rollingUpdate?: {
    maxSurge: number;
    maxUnavailable: number;
  };
}

export interface ResourceRequirements {
  cpu: string;
  memory: string;
  storage?: string;
}

export interface Taint {
  key: string;
  value: string;
  effect: 'NoSchedule' | 'PreferNoSchedule' | 'NoExecute';
}

export interface Toleration {
  key: string;
  operator: 'Equal' | 'Exists';
  value?: string;
  effect: 'NoSchedule' | 'PreferNoSchedule' | 'NoExecute';
}

export interface Affinity {
  nodeAffinity?: NodeAffinity;
  podAffinity?: PodAffinity;
  podAntiAffinity?: PodAffinity;
}

export interface NodeAffinity {
  requiredDuringSchedulingIgnoredDuringExecution?: NodeSelector;
  preferredDuringSchedulingIgnoredDuringExecution?: PreferredSchedulingTerm[];
}

export interface NodeSelector {
  nodeSelectorTerms: NodeSelectorTerm[];
}

export interface NodeSelectorTerm {
  matchExpressions: NodeSelectorRequirement[];
}

export interface NodeSelectorRequirement {
  key: string;
  operator: 'In' | 'NotIn' | 'Exists' | 'DoesNotExist' | 'Gt' | 'Lt';
  values?: string[];
}

export interface PreferredSchedulingTerm {
  weight: number;
  preference: NodeSelectorTerm;
}

export interface PodAffinity {
  requiredDuringSchedulingIgnoredDuringExecution?: PodAffinityTerm[];
  preferredDuringSchedulingIgnoredDuringExecution?: WeightedPodAffinityTerm[];
}

export interface PodAffinityTerm {
  labelSelector: LabelSelector;
  topologyKey: string;
}

export interface WeightedPodAffinityTerm {
  weight: number;
  podAffinityTerm: PodAffinityTerm;
}

export interface Namespace {
  id: string;
  name: string;
  status: 'Active' | 'Terminating';
  labels: Record<string, string>;
}

export interface Secret {
  id: string;
  name: string;
  namespace: string;
  type: 'Opaque' | 'kubernetes.io/service-account-token' | 'kubernetes.io/dockercfg';
  data: Record<string, string>;
}

export interface PriorityClass {
  id: string;
  name: string;
  value: number;
  globalDefault: boolean;
  description: string;
}

export interface Scheduler {
  id: string;
  name: string;
  enabled: boolean;
}

// Cluster State
export interface ClusterState {
  nodes: Node[];
  pods: Pod[];
  services: Service[];
  deployments: Deployment[];
  replicaSets: ReplicaSet[];
  namespaces: Namespace[];
  secrets: Secret[];
  priorityClasses: PriorityClass[];
  schedulers: Scheduler[];
}

export interface DockerState {
  containers: Container[];
  images: Image[];
}
