import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

interface TerminalProps {
  onCommand?: (command: string) => string;
  initialHistory?: string[];
}

export const Terminal: React.FC<TerminalProps> = ({ onCommand, initialHistory = [] }) => {
  const [history, setHistory] = useState<string[]>(initialHistory);
  const [currentCommand, setCurrentCommand] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [history]);

  const executeCommand = () => {
    if (!currentCommand.trim()) return;

    const output = onCommand ? onCommand(currentCommand) : `Command executed: ${currentCommand}`;
    
    setHistory([...history, `$ ${currentCommand}`, output]);
    setCommandHistory([...commandHistory, currentCommand]);
    setHistoryIndex(-1);
    setCurrentCommand('');
  };

  const handleKeyPress = (key: string) => {
    if (key === 'Enter') {
      executeCommand();
    } else if (key === 'ArrowUp') {
      if (commandHistory.length > 0) {
        const newIndex = historyIndex + 1;
        if (newIndex < commandHistory.length) {
          setHistoryIndex(newIndex);
          setCurrentCommand(commandHistory[commandHistory.length - 1 - newIndex]);
        }
      }
    } else if (key === 'ArrowDown') {
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCurrentCommand(commandHistory[commandHistory.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setCurrentCommand('');
      }
    }
  };

  const clearTerminal = () => {
    setHistory([]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Text style={styles.headerText}>Terminal</Text>
        <TouchableOpacity onPress={clearTerminal} style={styles.clearButton}>
          <Text style={styles.clearButtonText}>Clear</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView
        ref={scrollViewRef}
        style={styles.outputContainer}
        contentContainerStyle={styles.outputContent}
      >
        {history.map((line, index) => (
          <Text
            key={index}
            style={[
              styles.outputText,
              line.startsWith('$') && styles.commandText,
            ]}
          >
            {line}
          </Text>
        ))}
      </ScrollView>

      <View style={styles.inputContainer}>
        <Text style={styles.prompt}>$</Text>
        <TextInput
          style={styles.input}
          value={currentCommand}
          onChangeText={setCurrentCommand}
          onSubmitEditing={executeCommand}
          placeholder="Enter command..."
          placeholderTextColor="#666"
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
        />
        <TouchableOpacity onPress={executeCommand} style={styles.runButton}>
          <Text style={styles.runButtonText}>Run</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#252525',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#3e3e3e',
  },
  headerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#3e3e3e',
    borderRadius: 4,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 12,
  },
  outputContainer: {
    flex: 1,
  },
  outputContent: {
    padding: 12,
  },
  outputText: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#d4d4d4',
    marginBottom: 4,
  },
  commandText: {
    color: '#4ec9b0',
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252525',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#3e3e3e',
  },
  prompt: {
    color: '#4ec9b0',
    fontFamily: 'monospace',
    fontSize: 14,
    marginRight: 8,
    fontWeight: '600',
  },
  input: {
    flex: 1,
    fontFamily: 'monospace',
    fontSize: 14,
    color: '#d4d4d4',
    paddingVertical: 4,
  },
  runButton: {
    backgroundColor: '#007acc',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 4,
    marginLeft: 8,
  },
  runButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
