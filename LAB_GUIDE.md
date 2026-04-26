# 🧪 Lab 1: Building a Production Cluster

## Overview
An interactive, hands-on challenge where you build a complete Kubernetes cluster using real kubectl commands, nano editor, and bash.

## What You'll Build
- Production namespace
- Multi-container pods with labels
- ClusterIP and NodePort services
- Deployments with resource limits
- Secrets for credentials
- Node selectors and tolerations
- Priority classes

## Available Commands

### Kubectl Commands
```bash
# Get resources
kubectl get pods [-n namespace]
kubectl get services [-n namespace]
kubectl get deployments [-n namespace]
kubectl get namespaces
kubectl get all -n namespace

# Create resources
kubectl create namespace <name>
kubectl create secret generic <name> --from-literal=key=value -n namespace
kubectl apply -f <file.yaml>

# Delete resources
kubectl delete pod <name> -n namespace
kubectl delete service <name> -n namespace
kubectl delete namespace <name>

# Describe resources
kubectl describe pod <name> -n namespace
```

### File Management
```bash
nano <filename>          # Open YAML editor
cat <filename>           # View file content
ls                       # List files
```

### Helper Commands
```bash
help                     # Show available commands
hint                     # Get hint for current task
progress                 # Show lab progress
clear                    # Clear terminal
```

## How to Use Nano Editor

1. **Open a file:**
   ```bash
   nano pod.yaml
   ```

2. **Edit the content:**
   - Type your YAML manifest
   - Use the on-screen keyboard

3. **Save and exit:**
   - Tap "Save (^O)" button
   - Or tap "Exit (^X)" to cancel

4. **Apply the file:**
   ```bash
   kubectl apply -f pod.yaml
   ```

## Example YAML Templates

### Pod with Labels
```yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
  namespace: production
  labels:
    app: nginx
    tier: frontend
    env: production
spec:
  containers:
  - name: nginx
    image: nginx:latest
    ports:
    - containerPort: 80
```

### ClusterIP Service
```yaml
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
  namespace: production
spec:
  type: ClusterIP
  selector:
    app: nginx
  ports:
  - port: 80
    targetPort: 80
```

### NodePort Service
```yaml
apiVersion: v1
kind: Service
metadata:
  name: nginx-nodeport
  namespace: production
spec:
  type: NodePort
  selector:
    app: nginx
  ports:
  - port: 80
    targetPort: 80
    nodePort: 30080
```

### Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
      - name: nginx
        image: nginx:latest
        resources:
          limits:
            cpu: "500m"
            memory: "128Mi"
          requests:
            cpu: "250m"
            memory: "64Mi"
        ports:
        - containerPort: 80
```

### Deployment with Node Selector
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      nodeSelector:
        disktype: ssd
      containers:
      - name: nginx
        image: nginx:latest
```

### Deployment with Tolerations
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
  namespace: production
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      tolerations:
      - key: environment
        operator: Equal
        value: production
        effect: NoSchedule
      containers:
      - name: nginx
        image: nginx:latest
```

### Multi-Container Pod
```yaml
apiVersion: v1
kind: Pod
metadata:
  name: multi-container-pod
  namespace: production
spec:
  containers:
  - name: nginx
    image: nginx:latest
    ports:
    - containerPort: 80
  - name: sidecar
    image: busybox
    command: ['sh', '-c', 'while true; do echo logging; sleep 10; done']
```

### Priority Class
```yaml
apiVersion: scheduling.k8s.io/v1
kind: PriorityClass
metadata:
  name: high-priority
value: 1000
globalDefault: false
description: "High priority class for critical pods"
```

## Task Checklist

- [ ] Task 1: Create production namespace
- [ ] Task 2: Create pod YAML file
- [ ] Task 3: Add labels to pod
- [ ] Task 4: Create ClusterIP Service
- [ ] Task 5: Create NodePort Service
- [ ] Task 6: Create Deployment
- [ ] Task 7: Set Resource Limits
- [ ] Task 8: Create Secret
- [ ] Task 9: Add Node Selector
- [ ] Task 10: Add Tolerations
- [ ] Task 11: Create Multi-Container Pod
- [ ] Task 12: Create Priority Class
- [ ] Task 13: Verify Cluster

## Tips

💡 **Use hints:** Type `hint` to get help on the current task

💡 **Check progress:** Type `progress` to see how far you've come

💡 **View files:** Use `ls` to see your created YAML files

💡 **Edit anytime:** You can reopen and edit files with `nano <filename>`

💡 **Verify resources:** Use `kubectl get all -n production` to see everything

## Progress Tracking

The lab tracks your progress automatically! Each task is verified when you complete it:
- ✓ Green checkmark = Completed
- Number = Not yet completed

Watch the progress bar at the top to see your advancement toward 100%!

## Common Issues

**File not found:**
```bash
✗ Error: file pod.yaml not found
# Solution: Create it first with nano
nano pod.yaml
```

**Invalid YAML:**
```bash
✗ Error: Invalid YAML format
# Solution: Check your indentation and syntax
```

**Resource already exists:**
```bash
# Solution: Delete it first
kubectl delete pod <name> -n production
```

## Completion

When you complete all 13 tasks, you'll see:
```
🎉 Lab Completed!
Congratulations! You've successfully built a production Kubernetes cluster.
```

You'll have created a fully functional cluster with:
- ✅ Production namespace
- ✅ Labeled pods
- ✅ Multiple service types
- ✅ Scalable deployments
- ✅ Resource management
- ✅ Secrets
- ✅ Advanced scheduling

---

**Good luck! 🚀**
