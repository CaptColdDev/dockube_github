import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Clipboard,
} from 'react-native';
import { ShellState } from '../types/lab';

interface PseudoShellProps {
  onCommand: (command: string) => { output: string; shellState?: ShellState };
  shellState: ShellState;
  onShellStateChange: (state: ShellState) => void;
}

export const PseudoShell: React.FC<PseudoShellProps> = ({
  onCommand,
  shellState,
  onShellStateChange,
}) => {
  const [history, setHistory] = useState<string[]>([
    '🚀 Kubernetes Lab Terminal',
    'Type "help" for available commands',
    '',
  ]);
  const [currentCommand, setCurrentCommand] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [history]);

  const executeCommand = () => {
    if (!currentCommand.trim()) return;

    const prompt = `[${shellState.currentNamespace}] $ `;
    const result = onCommand(currentCommand);

    setHistory([...history, `${prompt}${currentCommand}`, result.output]);
    setCommandHistory([...commandHistory, currentCommand]);
    setHistoryIndex(-1);
    setCurrentCommand('');

    if (result.shellState) {
      onShellStateChange(result.shellState);
    }
  };

  const getPrompt = () => {
    return `[${shellState.currentNamespace}]$ `;
  };

  const copyCommandFromHistory = (line: string) => {
    // Extract command from prompt line (format: "[namespace] $ command")
    const match = line.match(/\[.*?\]\s*\$\s*(.+)/);
    if (match) {
      const command = match[1];
      setCurrentCommand(command);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Nano Editor Modal */}
      <Modal
        visible={shellState.editor.isOpen}
        animationType="slide"
        transparent={false}
      >
        <SafeAreaView style={styles.editorContainer}>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={0}
          >
            {/* Header with buttons at top */}
            <View style={styles.editorHeader}>
              <View style={styles.editorTitleRow}>
                <Text style={styles.editorTitle}>
                  GNU nano - {shellState.editor.filename}
                </Text>
              </View>
              <View style={styles.editorButtons}>
                <TouchableOpacity
                  style={[styles.editorButton, styles.exitButton]}
                  onPress={() => {
                    onShellStateChange({
                      ...shellState,
                      editor: { isOpen: false, filename: '', content: '' },
                    });
                  }}
                >
                  <Text style={styles.editorButtonText}>✕ Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.editorButton}
                  onPress={() => {
                    // Save file
                    const newFiles = { ...shellState.files };
                    newFiles[shellState.editor.filename] = shellState.editor.content;
                    onShellStateChange({
                      ...shellState,
                      files: newFiles,
                      editor: { isOpen: false, filename: '', content: '' },
                    });
                    setHistory([
                      ...history,
                      `File ${shellState.editor.filename} saved`,
                      '',
                    ]);
                  }}
                >
                  <Text style={styles.editorButtonText}>✓ Save</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
              <TextInput
                style={styles.editorInput}
                value={shellState.editor.content}
                onChangeText={(text) => {
                  onShellStateChange({
                    ...shellState,
                    editor: { ...shellState.editor, content: text },
                  });
                }}
                multiline
                autoFocus
                placeholder="Enter your YAML content here..."
                placeholderTextColor="#666"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </ScrollView>
            
            <View style={styles.editorFooter}>
              <Text style={styles.editorHelp}>^X Exit  ^O Save  ^W Where Is</Text>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>

      {/* Terminal Output */}
      <ScrollView
        ref={scrollViewRef}
        style={styles.outputContainer}
        contentContainerStyle={styles.outputContent}
      >
        {history.map((line, index) => {
          const isCommand = line.startsWith('[');
          return isCommand ? (
            <TouchableOpacity
              key={index}
              onPress={() => copyCommandFromHistory(line)}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.outputText, styles.promptText, styles.clickableCommand]}
              >
                {line}
              </Text>
            </TouchableOpacity>
          ) : (
            <Text
              key={index}
              style={[
                styles.outputText,
                line.startsWith('✓') && styles.successText,
                line.startsWith('✗') && styles.errorText,
                line.startsWith('💡') && styles.hintText,
              ]}
            >
              {line}
            </Text>
          );
        })}
      </ScrollView>

      {/* Command Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.prompt}>{getPrompt()}</Text>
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
    backgroundColor: '#0a0a0a',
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
  promptText: {
    color: '#4ec9b0',
    fontWeight: '600',
  },
  clickableCommand: {
    textDecorationLine: 'underline',
    textDecorationColor: '#4ec9b0',
  },
  successText: {
    color: '#4caf50',
  },
  errorText: {
    color: '#f44336',
  },
  hintText: {
    color: '#ffa726',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#333',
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
    backgroundColor: '#326ce5',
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
  // Editor styles
  editorContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  editorHeader: {
    backgroundColor: '#0a0a0a',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  editorTitleRow: {
    marginBottom: 12,
  },
  editorTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  editorInput: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#d4d4d4',
    padding: 12,
    textAlignVertical: 'top',
    minHeight: 400,
  },
  editorFooter: {
    backgroundColor: '#0a0a0a',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  editorHelp: {
    color: '#888',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  editorButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  editorButton: {
    backgroundColor: '#4caf50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    flex: 1,
    alignItems: 'center',
  },
  exitButton: {
    backgroundColor: '#f44336',
  },
  editorButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
