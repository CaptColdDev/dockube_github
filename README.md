# 🐳 ☸️ Dockube - Offline Docker & Kubernetes Training App

A fully offline-capable mobile application for learning and practicing Docker and Kubernetes, built with React Native and Expo. Perfect for training on the subway, airplane, or anywhere without internet!

## 🌟 Features

### Docker Playground
- **Interactive Terminal**: Execute Docker commands in a simulated environment
- **Container Management**: Create, start, stop, and remove containers
- **Image Management**: Pull and manage Docker images
- **Dockerfile Editor**: Write and build custom Docker images
- **Visual Resource Viewer**: See all containers and images at a glance

### Kubernetes Cluster Simulator
- **Multi-Node Cluster**: Simulated cluster with master and worker nodes
- **Resource Management**:
  - Pods (single and multi-container)
  - Services (ClusterIP, NodePort, LoadBalancer)
  - Deployments
  - ReplicaSets
  - Namespaces
  - Secrets
  - Priority Classes
- **Advanced Scheduling**:
  - Node Selector
  - Node Affinity
  - Taints and Tolerations
  - Resource Limits
  - Multiple Schedulers
- **YAML Editor**: Create resources using Kubernetes manifests
- **Visual Cluster View**: See your entire cluster at a glance

### Interactive Tutorials
- **Comprehensive Lessons**: Step-by-step tutorials for all concepts
- **Docker Basics**: Containers, images, Dockerfiles
- **Kubernetes Fundamentals**: Pods, services, deployments
- **Advanced Topics**: Scheduling, networking, security
- **Code Examples**: Real-world YAML and command examples

## 📱 Screenshots

(Screenshots would go here in a production README)

## 🚀 Getting Started

### Prerequisites
- Node.js 18 or higher
- npm or yarn
- Expo CLI
- iOS Simulator (Mac) or Android Emulator

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/dockube.git
cd dockube
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

4. Run on your platform:
- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Scan QR code with Expo Go app on your physical device

## 🏗️ Project Structure

```
dockube/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── CodeEditor.tsx   # YAML/Dockerfile editor
│   │   └── Terminal.tsx     # Interactive terminal
│   ├── contexts/            # React Context providers
│   │   ├── DockerContext.tsx
│   │   └── KubernetesContext.tsx
│   ├── screens/             # Main app screens
│   │   ├── HomeScreen.tsx
│   │   ├── DockerScreen.tsx
│   │   ├── KubernetesScreen.tsx
│   │   └── TutorialsScreen.tsx
│   ├── services/            # Core simulation engines
│   │   ├── DockerSimulator.ts
│   │   └── KubernetesSimulator.ts
│   └── types/               # TypeScript type definitions
│       └── index.ts
├── App.tsx                  # Main app component
├── package.json
└── tsconfig.json
```

## 🎯 Core Concepts Covered

### Docker
- Container lifecycle management
- Image creation and management
- Port mapping and networking
- Volume management
- Environment variables
- Dockerfile best practices

### Kubernetes
- **Workloads**: Pods, Deployments, ReplicaSets
- **Networking**: Services (ClusterIP, NodePort, LoadBalancer)
- **Configuration**: Namespaces, Labels, Selectors, Secrets
- **Scheduling**: 
  - Node Selector
  - Node Affinity/Anti-Affinity
  - Taints and Tolerations
  - Resource Requests and Limits
  - Priority Classes
- **Advanced**: Multi-container pods, Static pods, Custom schedulers

## 💾 Offline Capability

All app data is persisted locally using AsyncStorage:
- Docker containers and images are saved
- Kubernetes cluster state is preserved
- Tutorial progress is tracked
- No internet connection required after installation

## 🛠️ Technology Stack

- **Framework**: React Native with Expo
- **Language**: TypeScript
- **Navigation**: React Navigation
- **State Management**: React Context API
- **Storage**: AsyncStorage
- **UI**: React Native core components

## 📚 Usage Examples

### Docker Commands
```bash
# List all containers
docker ps -a

# Run a new container
docker run --name mynginx -p 8080:80 nginx

# Stop a container
docker stop mynginx

# Pull an image
docker pull redis:alpine
```

### Kubernetes YAML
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

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Docker and Kubernetes communities for the amazing technologies
- Expo team for the excellent mobile development framework
- All contributors and users of this educational tool

## 🎓 Learning Resources

This app simulates Docker and Kubernetes for learning purposes. For production use, please refer to:
- [Docker Documentation](https://docs.docker.com/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)

## 📞 Support

If you have questions or need help:
- Open an issue on GitHub
- Check the interactive tutorials in the app
- Review the code examples

---

**Happy Learning! 🚀**

Made with ❤️ for the container orchestration community
