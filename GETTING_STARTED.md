# 🚀 Quick Start Guide - Dockube

## Running the App

### Option 1: Start Development Server
```bash
npm start
```

This will:
- Start the Metro bundler
- Show a QR code in your terminal
- Open Expo DevTools in your browser

### Option 2: Run on iOS Simulator (macOS only)
```bash
npm run ios
```

### Option 3: Run on Android Emulator
```bash
npm run android
```

### Option 4: Run on Physical Device
1. Install the **Expo Go** app from App Store or Play Store
2. Run `npm start`
3. Scan the QR code with:
   - **iOS**: Use the Camera app
   - **Android**: Use the Expo Go app

## What to Try First

### 1. Docker Playground 🐳

**Try these commands:**
```bash
# List all containers
docker ps -a

# Pull an image
docker pull nginx

# Run a container
docker run --name web -p 8080:80 nginx

# List running containers
docker ps

# Stop the container
docker stop web
```

**Use the Dockerfile Editor:**
1. Go to Docker → Dockerfile tab
2. Edit the sample Dockerfile
3. Click "Build Image"

### 2. Kubernetes Cluster ☸️

**Explore the cluster:**
1. Go to Kubernetes → Cluster tab
2. See your nodes, namespaces, and resources
3. Check the 3-node cluster setup (1 master, 2 workers)

**Create resources with YAML:**
1. Go to Kubernetes → YAML Editor tab
2. Try this sample pod:

```yaml
apiVersion: v1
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
    - containerPort: 80
```

3. Click "kubectl apply"
4. Go to Resources tab to see your pod

**Create a Deployment:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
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
        ports:
        - containerPort: 80
```

**Create a Service:**
```yaml
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
spec:
  type: NodePort
  selector:
    app: nginx
  ports:
  - port: 80
    targetPort: 80
```

### 3. Interactive Tutorials 📚

1. Go to Tutorials
2. Start with "Docker Basics"
3. Follow the step-by-step lessons
4. Try the code examples in the playgrounds

## Features to Explore

### Docker Features
- ✅ Container lifecycle management
- ✅ Image management
- ✅ Interactive terminal
- ✅ Dockerfile editor
- ✅ Resource visualization

### Kubernetes Features
- ✅ Multi-node cluster (3 nodes)
- ✅ Pods (single & multi-container)
- ✅ Services (ClusterIP, NodePort, LoadBalancer)
- ✅ Deployments & ReplicaSets
- ✅ Namespaces
- ✅ Labels & Selectors
- ✅ Node scheduling (taints, tolerations, affinity)
- ✅ Resource limits
- ✅ Secrets

## Offline Usage

The app works 100% offline! Once installed:
- ✅ All simulators run locally
- ✅ State is persisted with AsyncStorage
- ✅ No internet needed
- ✅ Perfect for learning on the go

## Troubleshooting

### Metro Bundler Issues
```bash
# Clear cache and restart
npm start -- --clear
```

### iOS Simulator Not Opening
```bash
# Make sure Xcode is installed
xcode-select --install

# Then try again
npm run ios
```

### Android Emulator Issues
```bash
# Make sure Android Studio is installed
# Start an emulator from AVD Manager
# Then run
npm run android
```

### TypeScript Errors
If you see TypeScript errors, they should resolve automatically. The app is fully typed and production-ready.

## Next Steps

1. **Complete a tutorial** - Start with Docker Basics
2. **Create a multi-container pod** - Try running multiple containers
3. **Practice deployments** - Scale up and down
4. **Explore scheduling** - Try taints, tolerations, and affinity
5. **Build your own examples** - Use the YAML editor

## Tips

- 💡 The state persists across app restarts
- 💡 Each feature has example code in tutorials
- 💡 Use the Docker terminal for quick experiments
- 💡 YAML editor has auto-formatting
- 💡 All K8s resources are visualized in real-time

## Need Help?

- Check the tutorials in-app
- Review the README.md
- All features work offline - experiment freely!

---

**Happy Learning! 🚀**
