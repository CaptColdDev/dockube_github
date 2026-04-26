import { Container, Image, DockerState } from '../types';

class DockerSimulator {
  private state: DockerState = {
    containers: [],
    images: [],
  };

  // Initialize with some default images
  constructor() {
    this.state.images = [
      {
        id: 'img-1',
        name: 'nginx',
        tag: 'latest',
        size: 142000000,
        createdAt: new Date(),
      },
      {
        id: 'img-2',
        name: 'node',
        tag: '18-alpine',
        size: 175000000,
        createdAt: new Date(),
      },
      {
        id: 'img-3',
        name: 'postgres',
        tag: '15',
        size: 379000000,
        createdAt: new Date(),
      },
      {
        id: 'img-4',
        name: 'redis',
        tag: 'alpine',
        size: 32000000,
        createdAt: new Date(),
      },
    ];
  }

  // Container operations
  createContainer(params: {
    name: string;
    image: string;
    ports?: { hostPort: number; containerPort: number }[];
    env?: Record<string, string>;
    command?: string;
  }): Container {
    const container: Container = {
      id: `container-${Date.now()}`,
      name: params.name,
      image: params.image,
      status: 'stopped',
      ports: params.ports?.map(p => ({ ...p, protocol: 'tcp' as const })) || [],
      env: params.env || {},
      volumes: [],
      createdAt: new Date(),
      command: params.command,
    };

    this.state.containers.push(container);
    return container;
  }

  startContainer(id: string): Container | null {
    const container = this.state.containers.find(c => c.id === id);
    if (container) {
      container.status = 'running';
    }
    return container || null;
  }

  stopContainer(id: string): Container | null {
    const container = this.state.containers.find(c => c.id === id);
    if (container) {
      container.status = 'stopped';
    }
    return container || null;
  }

  removeContainer(id: string): boolean {
    const index = this.state.containers.findIndex(c => c.id === id);
    if (index !== -1) {
      this.state.containers.splice(index, 1);
      return true;
    }
    return false;
  }

  listContainers(all: boolean = false): Container[] {
    if (all) {
      return [...this.state.containers];
    }
    return this.state.containers.filter(c => c.status === 'running');
  }

  getContainer(id: string): Container | null {
    return this.state.containers.find(c => c.id === id) || null;
  }

  // Image operations
  pullImage(name: string, tag: string = 'latest'): Image {
    const image: Image = {
      id: `img-${Date.now()}`,
      name,
      tag,
      size: Math.floor(Math.random() * 500000000) + 50000000,
      createdAt: new Date(),
    };

    this.state.images.push(image);
    return image;
  }

  listImages(): Image[] {
    return [...this.state.images];
  }

  removeImage(id: string): boolean {
    const index = this.state.images.findIndex(img => img.id === id);
    if (index !== -1) {
      this.state.images.splice(index, 1);
      return true;
    }
    return false;
  }

  // Execute docker commands (pseudo CLI)
  executeCommand(command: string): string {
    const parts = command.trim().split(/\s+/);
    const cmd = parts[1]; // Skip 'docker'

    try {
      switch (cmd) {
        case 'ps':
          return this.formatContainersList(this.listContainers(parts.includes('-a')));
        
        case 'images':
          return this.formatImagesList(this.listImages());
        
        case 'run':
          return this.handleRunCommand(parts.slice(2));
        
        case 'start':
          const startId = parts[2];
          this.startContainer(startId);
          return startId;
        
        case 'stop':
          const stopId = parts[2];
          this.stopContainer(stopId);
          return stopId;
        
        case 'rm':
          const rmId = parts[2];
          this.removeContainer(rmId);
          return rmId;
        
        case 'pull':
          const [imgName, imgTag] = parts[2].split(':');
          const img = this.pullImage(imgName, imgTag || 'latest');
          return `Pulled ${img.name}:${img.tag}`;
        
        default:
          return `Unknown command: ${cmd}`;
      }
    } catch (error) {
      return `Error: ${error}`;
    }
  }

  private handleRunCommand(args: string[]): string {
    const params: any = {
      name: '',
      image: '',
      ports: [],
      env: {},
    };

    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--name') {
        params.name = args[++i];
      } else if (args[i] === '-p') {
        const [host, container] = args[++i].split(':');
        params.ports.push({ hostPort: parseInt(host), containerPort: parseInt(container) });
      } else if (args[i] === '-e') {
        const [key, value] = args[++i].split('=');
        params.env[key] = value;
      } else if (!args[i].startsWith('-')) {
        params.image = args[i];
        break;
      }
    }

    if (!params.name) params.name = `container-${Date.now()}`;
    const container = this.createContainer(params);
    this.startContainer(container.id);
    return container.id;
  }

  private formatContainersList(containers: Container[]): string {
    if (containers.length === 0) return 'No containers';
    
    let output = 'CONTAINER ID\tIMAGE\t\tSTATUS\t\tNAME\n';
    containers.forEach(c => {
      output += `${c.id.substring(0, 12)}\t${c.image}\t${c.status}\t${c.name}\n`;
    });
    return output;
  }

  private formatImagesList(images: Image[]): string {
    if (images.length === 0) return 'No images';
    
    let output = 'REPOSITORY\tTAG\t\tIMAGE ID\tSIZE\n';
    images.forEach(img => {
      const sizeMB = (img.size / 1000000).toFixed(2);
      output += `${img.name}\t${img.tag}\t\t${img.id.substring(0, 12)}\t${sizeMB}MB\n`;
    });
    return output;
  }

  getState(): DockerState {
    return { ...this.state };
  }

  setState(state: DockerState): void {
    this.state = state;
  }
}

export default new DockerSimulator();
