import { Lab } from '../types/lab';

export const lab1: Lab = {
  id: 'lab-1',
  title: 'Lab 1: Pods Basic',
  description: 'Learn basic pod operations with kubectl. 4 pods are pre-created with a controlplane node.',
  difficulty: 'beginner',
  totalProgress: 0,
  tasks: [
    {
      id: 'task-1',
      title: 'Check how many pods are there',
      description: 'Count the number of pods currently running in the cluster',
      hint: 'Check the documentation or use the "kubectl --help" command',
      solution: 'kubectl get pods',
      answer: '4',
      answerType: 'number',
      expectedCommands: ['kubectl get pods'],
      verification: (state) => {
        // Only complete if user has run the command (can't auto-detect this)
        return false;
      },
      completed: false,
    },
    {
      id: 'task-2',
      title: 'Check the details of the pods',
      description: 'View detailed information about all pods. How many pods are there?',
      hint: 'Check the documentation or use the "kubectl --help" command',
      solution: 'kubectl describe pods',
      answer: '2',
      answerType: 'number',
      expectedCommands: ['kubectl describe pods'],
      verification: (state) => {
        return false;
      },
      completed: false,
    },
    {
      id: 'task-3',
      title: 'What is the image of the "charcoal-pod"?',
      description: 'Find which container image is used in the charcoal-pod',
      hint: 'Use "kubectl describe pods charcoal-pod" to find the answer',
      solution: 'Answer: redis\n\nUse: kubectl describe pods charcoal-pod',
      answer: 'redis',
      answerType: 'text',
      expectedCommands: ['kubectl describe pods charcoal-pod', 'kubectl describe pod charcoal-pod'],
      verification: (state) => {
        // Don't auto-complete just because pod exists
        return false;
      },
      completed: false,
    },
    {
      id: 'task-4',
      title: 'Create a new pod',
      description: 'Create a new pod with name: webapp-nginx, image: nginx',
      hint: 'Use: kubectl run <pod-name> --image=<image-name>',
      solution: 'Option 1 (Quick):\nkubectl run webapp-nginx --image=nginx\n\nOption 2 (YAML):\n1. nano webapp-nginx.yaml\n2. Add:\napiVersion: v1\nkind: Pod\nmetadata:\n  name: webapp-nginx\nspec:\n  containers:\n    - name: nginx-container\n      image: nginx\n3. Save and exit\n4. kubectl apply -f webapp-nginx.yaml',
      expectedCommands: ['kubectl run webapp-nginx', 'kubectl apply -f webapp-nginx.yaml'],
      verification: (state) => {
        return state.pods.some((p: any) => p.name === 'webapp-nginx');
      },
      completed: false,
    },
    {
      id: 'task-5',
      title: 'How many pods are there now?',
      description: 'Count the total number of pods after creating webapp-nginx',
      hint: 'Check the documentation or use the "kubectl --help" command',
      solution: 'kubectl get pods\n\nAnswer: 5 pods',
      answer: '5',
      answerType: 'number',
      expectedCommands: ['kubectl get pods'],
      verification: (state) => {
        return state.pods.length >= 5;
      },
      completed: false,
    },
    {
      id: 'task-6',
      title: 'What images are used in the "webprod" pod?',
      description: 'Find the container images used in the webprod pod',
      hint: 'Check the documentation or use the "kubectl --help" command',
      solution: 'kubectl describe pods webprod\n\nOR\n\nkubectl get pods webprod -o yaml\n\nAnswer:\n1. nginx\n2. whitesauce',
      expectedCommands: ['kubectl describe pods webprod', 'kubectl describe pod webprod', 'kubectl get pods webprod'],
      verification: (state) => {
        // Don't auto-complete just because pod exists
        return false;
      },
      completed: false,
    },
    {
      id: 'task-7',
      title: 'What is the state of container "whitesauce"?',
      description: 'Check the state of the whitesauce container in the webprod pod',
      hint: 'Check the documentation or use the "kubectl --help" command',
      solution: 'kubectl describe pods webprod\n\nYou\'ll find the container is in error state (ImagePullBackOff)\n\nAnswer: error',
      answer: 'error',
      answerType: 'text',
      expectedCommands: ['kubectl describe pods webprod', 'kubectl describe pod webprod'],
      verification: (state) => {
        return false;
      },
      completed: false,
    },
    {
      id: 'task-8',
      title: 'Why is the "whitesauce" container not running?',
      description: 'Identify the reason for the container error',
      hint: 'Check the state of the container using kubectl describe',
      solution: 'kubectl describe pods webprod\n\nMultiple choice:\nA. Connection error\nB. It needs more time to pull the image\nC. Whitesauce image does not exist or requires authentication ✓\nD. The container needs to be recreated\n\nAnswer: C is correct\n\nThe whitesauce image cannot be pulled because it does not exist in the registry.',
      answer: 'C',
      answerType: 'multipleChoice',
      multipleChoiceOptions: [
        'A. Connection error',
        'B. It needs more time to pull the image',
        'C. Whitesauce image does not exist or requires authentication',
        'D. The container needs to be recreated',
      ],
      expectedCommands: ['kubectl describe pods webprod'],
      verification: (state) => {
        return false;
      },
      completed: false,
    },
    {
      id: 'task-9',
      title: 'Delete the "webprod" pod',
      description: 'Remove the webprod pod from the cluster',
      hint: 'Check the documentation or use the "kubectl --help" command',
      solution: 'kubectl delete pods webprod\n\nOR\n\nkubectl delete pod webprod',
      expectedCommands: ['kubectl delete pods webprod', 'kubectl delete pod webprod'],
      verification: (state) => {
        return !state.pods.some((p: any) => p.name === 'webprod');
      },
      completed: false,
    },
    {
      id: 'task-10',
      title: 'Create a pod with YAML file',
      description: 'Create a YAML file for a pod named "falafel-gyro" with image redis007',
      hint: 'Check the documentation or use the "kubectl --help" command',
      solution: '1. nano falafel-gyro.yaml\n2. Add:\napiVersion: v1\nkind: Pod\nmetadata:\n  name: falafel-gyro\nspec:\n  containers:\n    - name: redis-container\n      image: redis007\n3. Save and exit\n4. kubectl create -f falafel-gyro.yaml',
      expectedCommands: ['kubectl create -f falafel-gyro.yaml', 'kubectl apply -f falafel-gyro.yaml'],
      verification: (state) => {
        return state.pods.some((p: any) => p.name === 'falafel-gyro');
      },
      completed: false,
    },
    {
      id: 'task-11',
      title: 'Fix the image in falafel-gyro',
      description: 'Edit the falafel-gyro.yaml file and fix the incorrect image name (redis007 → redis)',
      hint: 'Edit the file and apply the change',
      solution: '1. nano falafel-gyro.yaml\n2. Change image from redis007 to redis:\napiVersion: v1\nkind: Pod\nmetadata:\n  name: falafel-gyro\nspec:\n  containers:\n    - name: redis-container\n      image: redis\n3. Save and exit\n4. kubectl apply -f falafel-gyro.yaml',
      expectedCommands: ['kubectl apply -f falafel-gyro.yaml'],
      verification: (state) => {
        const pod = state.pods.find((p: any) => p.name === 'falafel-gyro');
        return pod?.containers?.some((c: any) => c.image === 'redis');
      },
      completed: false,
    },
  ],
};
