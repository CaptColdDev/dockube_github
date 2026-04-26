import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DockerSimulator from '../services/DockerSimulator';
import { DockerState } from '../types';

interface DockerContextType {
  state: DockerState;
  refreshState: () => void;
  executeCommand: (command: string) => string;
}

const DockerContext = createContext<DockerContextType | undefined>(undefined);

const DOCKER_STORAGE_KEY = '@dockube_docker_state';

export const DockerProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DockerState>(DockerSimulator.getState());

  useEffect(() => {
    loadState();
  }, []);

  useEffect(() => {
    saveState();
  }, [state]);

  const loadState = async () => {
    try {
      const saved = await AsyncStorage.getItem(DOCKER_STORAGE_KEY);
      if (saved) {
        const parsedState = JSON.parse(saved);
        DockerSimulator.setState(parsedState);
        setState(parsedState);
      }
    } catch (error) {
      console.error('Failed to load Docker state:', error);
    }
  };

  const saveState = async () => {
    try {
      await AsyncStorage.setItem(DOCKER_STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save Docker state:', error);
    }
  };

  const refreshState = () => {
    setState(DockerSimulator.getState());
  };

  const executeCommand = (command: string): string => {
    const result = DockerSimulator.executeCommand(command);
    refreshState();
    return result;
  };

  return (
    <DockerContext.Provider value={{ state, refreshState, executeCommand }}>
      {children}
    </DockerContext.Provider>
  );
};

export const useDocker = (): DockerContextType => {
  const context = useContext(DockerContext);
  if (!context) {
    throw new Error('useDocker must be used within DockerProvider');
  }
  return context;
};
