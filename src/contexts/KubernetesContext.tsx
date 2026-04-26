import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import KubernetesSimulator from '../services/KubernetesSimulator';
import { ClusterState, Pod, Service, Deployment, Namespace, Secret, Node } from '../types';

interface KubernetesContextType {
  state: ClusterState;
  refreshState: () => void;
  resetCluster: () => void;
  createPod: (params: any) => Pod;
  deletePod: (name: string, namespace: string) => boolean;
  createService: (params: any) => Service;
  deleteService: (name: string, namespace: string) => boolean;
  createDeployment: (params: any) => Deployment;
  scaleDeployment: (name: string, namespace: string, replicas: number) => boolean;
  createNamespace: (name: string) => Namespace;
  deleteNamespace: (name: string) => boolean;
  createSecret: (params: any) => Secret;
  addNode: (params: any) => Node;
  taintNode: (nodeName: string, taint: any) => boolean;
}

const KubernetesContext = createContext<KubernetesContextType | undefined>(undefined);

const K8S_STORAGE_KEY = '@dockube_k8s_state';

export const KubernetesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ClusterState>(KubernetesSimulator.getState());

  useEffect(() => {
    loadState();
  }, []);

  useEffect(() => {
    saveState();
  }, [state]);

  const loadState = async () => {
    try {
      const saved = await AsyncStorage.getItem(K8S_STORAGE_KEY);
      if (saved) {
        const parsedState = JSON.parse(saved);
        KubernetesSimulator.setState(parsedState);
        setState(parsedState);
      }
    } catch (error) {
      console.error('Failed to load K8s state:', error);
    }
  };

  const saveState = async () => {
    try {
      await AsyncStorage.setItem(K8S_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save K8s state:', error);
    }
  };

  const refreshState = () => {
    setState(KubernetesSimulator.getState());
  };

  const resetCluster = async () => {
    try {
      // Reset simulator to initial state
      KubernetesSimulator.reset();
      // Clear AsyncStorage
      await AsyncStorage.removeItem(K8S_STORAGE_KEY);
      // Refresh UI state
      refreshState();
    } catch (error) {
      console.error('Failed to reset cluster:', error);
    }
  };

  const createPod = (params: any): Pod => {
    const pod = KubernetesSimulator.createPod(params);
    refreshState();
    return pod;
  };

  const deletePod = (name: string, namespace: string): boolean => {
    const result = KubernetesSimulator.deletePod(name, namespace);
    refreshState();
    return result;
  };

  const createService = (params: any): Service => {
    const service = KubernetesSimulator.createService(params);
    refreshState();
    return service;
  };

  const deleteService = (name: string, namespace: string): boolean => {
    const result = KubernetesSimulator.deleteService(name, namespace);
    refreshState();
    return result;
  };

  const createDeployment = (params: any): Deployment => {
    const deployment = KubernetesSimulator.createDeployment(params);
    refreshState();
    return deployment;
  };

  const scaleDeployment = (name: string, namespace: string, replicas: number): boolean => {
    const result = KubernetesSimulator.scaleDeployment(name, namespace, replicas);
    refreshState();
    return result;
  };

  const createNamespace = (name: string): Namespace => {
    const ns = KubernetesSimulator.createNamespace(name);
    refreshState();
    return ns;
  };

  const deleteNamespace = (name: string): boolean => {
    const result = KubernetesSimulator.deleteNamespace(name);
    refreshState();
    return result;
  };

  const createSecret = (params: any): Secret => {
    const secret = KubernetesSimulator.createSecret(params);
    refreshState();
    return secret;
  };

  const addNode = (params: any): Node => {
    const node = KubernetesSimulator.addNode(params);
    refreshState();
    return node;
  };

  const taintNode = (nodeName: string, taint: any): boolean => {
    const result = KubernetesSimulator.taintNode(nodeName, taint);
    refreshState();
    return result;
  };

  return (
    <KubernetesContext.Provider
      value={{
        state,
        refreshState,
        resetCluster,
        createPod,
        deletePod,
        createService,
        deleteService,
        createDeployment,
        scaleDeployment,
        createNamespace,
        deleteNamespace,
        createSecret,
        addNode,
        taintNode,
      }}
    >
      {children}
    </KubernetesContext.Provider>
  );
};

export const useKubernetes = (): KubernetesContextType => {
  const context = useContext(KubernetesContext);
  if (!context) {
    throw new Error('useKubernetes must be used within KubernetesProvider');
  }
  return context;
};
