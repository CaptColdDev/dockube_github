import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Text, ScrollView } from 'react-native';

interface CodeEditorProps {
  value: string;
  onChange: (text: string) => void;
  language?: 'dockerfile' | 'yaml' | 'shell';
  placeholder?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language = 'yaml',
  placeholder = 'Enter your code here...',
}) => {
  const [cursorPosition, setCursorPosition] = useState(0);

  const getLineNumbers = () => {
    const lines = value.split('\n');
    return lines.map((_, index) => index + 1).join('\n');
  };

  return (
    <View style={styles.container}>
      <View style={styles.editorContainer}>
        <View style={styles.lineNumbers}>
          <Text style={styles.lineNumberText}>{getLineNumbers()}</Text>
        </View>
        <ScrollView style={styles.codeContainer} horizontal>
          <TextInput
            style={styles.codeInput}
            value={value}
            onChangeText={onChange}
            multiline
            placeholder={placeholder}
            placeholderTextColor="#888"
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            keyboardType="default"
            onSelectionChange={(event) => {
              setCursorPosition(event.nativeEvent.selection.start);
            }}
          />
        </ScrollView>
      </View>
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>
          {language.toUpperCase()} | Line {value.substring(0, cursorPosition).split('\n').length}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
    borderRadius: 8,
    overflow: 'hidden',
  },
  editorContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  lineNumbers: {
    backgroundColor: '#252525',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRightWidth: 1,
    borderRightColor: '#3e3e3e',
  },
  lineNumberText: {
    fontFamily: 'monospace',
    fontSize: 14,
    color: '#858585',
    lineHeight: 20,
  },
  codeContainer: {
    flex: 1,
  },
  codeInput: {
    flex: 1,
    fontFamily: 'monospace',
    fontSize: 14,
    color: '#d4d4d4',
    padding: 12,
    lineHeight: 20,
    minWidth: '100%',
  },
  statusBar: {
    backgroundColor: '#007acc',
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
});
