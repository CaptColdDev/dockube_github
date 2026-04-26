export interface LabTask {
  id: string;
  title: string;
  description: string;
  hint: string;
  solution?: string;
  answer?: string;
  answerType?: 'text' | 'number' | 'multipleChoice';
  multipleChoiceOptions?: string[];
  verification: (state: any) => boolean;
  expectedCommands?: string[];
  completed: boolean;
}

export interface Lab {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  tasks: LabTask[];
  totalProgress: number;
}

export interface ShellState {
  currentDirectory: string;
  currentNamespace: string;
  editor: {
    isOpen: boolean;
    filename: string;
    content: string;
  };
  files: Record<string, string>;
}
