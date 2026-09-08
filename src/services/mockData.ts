import { User, StudyGroup, ResourceItem, ScheduledSession, ChatMessage, StudyNote, RoomParticipant } from '../types';

export const CURRENT_USER: User = {
  id: 'usr_curr_101',
  name: 'Alex Vance',
  email: 'alex.vance@campus.edu',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  university: 'UC Berkeley',
  major: 'Computer Science & Cognitive Science',
  year: 'Junior (3rd Year)'
};

export const INITIAL_STUDY_GROUPS: StudyGroup[] = [
  {
    id: 'grp_cs189',
    title: 'CS 189: Intro to Machine Learning & Neural Networks',
    courseCode: 'CS-189',
    subject: 'Computer Science',
    description: 'Weekly deep dive into gradient descent, backprop math, SVMs, and PyTorch assignment debugging. Exam prep & problem sets.',
    hostId: 'usr_2',
    hostName: 'Dr. Elena Rostova',
    hostAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
    membersCount: 8,
    maxMembers: 12,
    isLive: true,
    meetingSchedule: 'Mon, Wed, Fri • 4:00 PM EST',
    tags: ['Machine Learning', 'PyTorch', 'Math', 'Midterm Prep'],
    level: 'Undergraduate',
    coverGradient: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    isJoined: true,
    createdAt: '2026-08-15'
  },
  {
    id: 'grp_math54',
    title: 'MATH 54: Linear Algebra & Differential Equations',
    courseCode: 'MATH-54',
    subject: 'Mathematics',
    description: 'Collaborative matrix proofs, eigenvalues, vector spaces, and ODE problem solving. Working through past midterm archives.',
    hostId: 'usr_3',
    hostName: 'Marcus Chen',
    hostAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    membersCount: 14,
    maxMembers: 20,
    isLive: true,
    meetingSchedule: 'Tue, Thu • 6:30 PM EST',
    tags: ['Linear Algebra', 'Eigenvectors', 'Proofs', 'Differential Equations'],
    level: 'Undergraduate',
    coverGradient: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    isJoined: true,
    createdAt: '2026-08-20'
  },
  {
    id: 'grp_cs162',
    title: 'CS 162: Operating Systems & System Programming',
    courseCode: 'CS-162',
    subject: 'Computer Science',
    description: 'Threads, virtual memory, Pintos OS kernel project collaboration, synchronization primitives, and distributed consensus.',
    hostId: 'usr_4',
    hostName: 'Siddharth Patel',
    hostAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    membersCount: 6,
    maxMembers: 10,
    isLive: false,
    meetingSchedule: 'Daily • 8:00 PM EST',
    tags: ['C++', 'Operating Systems', 'Concurrency', 'Pintos'],
    level: 'Undergraduate',
    coverGradient: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    isJoined: true,
    createdAt: '2026-08-22'
  },
  {
    id: 'grp_chem3a',
    title: 'CHEM 3A: Organic Chemistry Structure & Reactivity',
    courseCode: 'CHEM-3A',
    subject: 'Natural Sciences',
    description: 'Mastering reaction mechanisms, stereochemistry, SN1/SN2/E1/E2 pathways, and synthesis retrosynthesis puzzles.',
    hostId: 'usr_5',
    hostName: 'Amina Al-Mansoor',
    hostAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    membersCount: 11,
    maxMembers: 15,
    isLive: true,
    meetingSchedule: 'Wed, Sat • 2:00 PM EST',
    tags: ['Organic Chemistry', 'Mechanisms', 'Pre-Med', 'Synthesis'],
    level: 'Undergraduate',
    coverGradient: 'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
    isJoined: false,
    createdAt: '2026-08-25'
  },
  {
    id: 'grp_econ101',
    title: 'ECON 101: Microeconomic Theory & Game Theory',
    courseCode: 'ECON-101',
    subject: 'Business & Economics',
    description: 'Nash equilibrium, consumer theory, market structures, oligopolies, and quantitative problem sets with calculus.',
    hostId: 'usr_6',
    hostName: 'Julian Thorne',
    hostAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200',
    membersCount: 9,
    maxMembers: 16,
    isLive: false,
    meetingSchedule: 'Mon, Thu • 5:00 PM EST',
    tags: ['Microeconomics', 'Game Theory', 'Optimization', 'Calculus'],
    level: 'Undergraduate',
    coverGradient: 'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
    isJoined: false,
    createdAt: '2026-08-28'
  },
  {
    id: 'grp_bio100',
    title: 'BIO 100: Molecular & Cellular Biology Foundations',
    courseCode: 'BIO-100',
    subject: 'Medicine & Health',
    description: 'Cellular signaling pathways, CRISPR gene editing discussions, recombinant DNA tech, and laboratory report reviews.',
    hostId: 'usr_7',
    hostName: 'Chloe Bennett',
    hostAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    membersCount: 15,
    maxMembers: 20,
    isLive: false,
    meetingSchedule: 'Sun, Tue • 7:00 PM EST',
    tags: ['Biology', 'Genetics', 'Cell Signaling', 'Lab Prep'],
    level: 'Undergraduate',
    coverGradient: 'linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)',
    isJoined: true,
    createdAt: '2026-09-01'
  }
];

export const INITIAL_RESOURCES: ResourceItem[] = [
  {
    id: 'res_1',
    title: 'CS 189 Complete Midterm Cheat Sheet & Algorithm Derivations',
    courseCode: 'CS-189',
    subject: 'Computer Science',
    type: 'Cheatsheet',
    size: '3.4 MB',
    downloads: 482,
    rating: 4.9,
    author: 'Elena Rostova',
    uploadDate: 'Sep 2, 2026',
    description: 'Condensed 4-page guide containing all loss functions, backprop matrix formulas, kernel tricks, and bias-variance tradeoff diagrams.',
    tags: ['Machine Learning', 'Cheat Sheet', 'Math']
  },
  {
    id: 'res_2',
    title: 'MATH 54 Comprehensive Eigenvalues & Diagonalization Notes',
    courseCode: 'MATH-54',
    subject: 'Mathematics',
    type: 'Lecture Slides',
    size: '8.1 MB',
    downloads: 310,
    rating: 4.8,
    author: 'Marcus Chen',
    uploadDate: 'Aug 29, 2026',
    description: 'Step-by-step worked examples on Jordan canonical form, Gram-Schmidt orthogonalization, and inner product spaces.',
    tags: ['Linear Algebra', 'Worked Examples', 'Exam Prep']
  },
  {
    id: 'res_3',
    title: 'CHEM 3A Reaction Mechanisms Master Compendium (SN1, SN2, E1, E2)',
    courseCode: 'CHEM-3A',
    subject: 'Natural Sciences',
    type: 'Summary Notes',
    size: '12.6 MB',
    downloads: 620,
    rating: 5.0,
    author: 'Amina Al-Mansoor',
    uploadDate: 'Aug 24, 2026',
    description: 'High-resolution colored reaction mechanisms handbook covering 70+ organic synthesis pathways with arrows and transition states.',
    tags: ['Organic Chemistry', 'Synthesis', 'Reactions']
  },
  {
    id: 'res_4',
    title: 'CS 162 Pintos Project 1 & 2 Synchronization Survival Guide',
    courseCode: 'CS-162',
    subject: 'Computer Science',
    type: 'PDF',
    size: '5.2 MB',
    downloads: 275,
    rating: 4.7,
    author: 'Siddharth Patel',
    uploadDate: 'Sep 4, 2026',
    description: 'Critical tips on avoiding race conditions, semaphores vs locks, alarm clocks, and priority donation hierarchies.',
    tags: ['Operating Systems', 'Pintos', 'C++']
  },
  {
    id: 'res_5',
    title: 'ECON 101 Microeconomics Fall 2025 Past Final Exam with Solutions',
    courseCode: 'ECON-101',
    subject: 'Business & Economics',
    type: 'Past Exam',
    size: '4.8 MB',
    downloads: 512,
    rating: 4.9,
    author: 'Julian Thorne',
    uploadDate: 'Sep 1, 2026',
    description: 'Official university past final exam with complete annotated answer keys, calculus steps, and graphical explanations.',
    tags: ['Economics', 'Past Exam', 'Finals']
  }
];

export const INITIAL_SCHEDULE: ScheduledSession[] = [
  {
    id: 'sch_1',
    groupId: 'grp_cs189',
    groupTitle: 'CS 189: Intro to Machine Learning',
    courseCode: 'CS-189',
    time: '4:00 PM - 5:30 PM',
    date: 'Today',
    day: 'Today',
    hostName: 'Dr. Elena Rostova',
    attendeesCount: 8,
    isToday: true
  },
  {
    id: 'sch_2',
    groupId: 'grp_math54',
    groupTitle: 'MATH 54: Linear Algebra Discussion',
    courseCode: 'MATH-54',
    time: '6:30 PM - 8:00 PM',
    date: 'Today',
    day: 'Today',
    hostName: 'Marcus Chen',
    attendeesCount: 14,
    isToday: true
  },
  {
    id: 'sch_3',
    groupId: 'grp_cs162',
    groupTitle: 'CS 162: Pintos Project Sprint',
    courseCode: 'CS-162',
    time: '8:00 PM - 9:30 PM',
    date: 'Tomorrow',
    day: 'Wednesday',
    hostName: 'Siddharth Patel',
    attendeesCount: 6,
    isToday: false
  },
  {
    id: 'sch_4',
    groupId: 'grp_bio100',
    groupTitle: 'BIO 100: Cell Signaling Lab Review',
    courseCode: 'BIO-100',
    time: '7:00 PM - 8:30 PM',
    date: 'Thursday',
    day: 'Thursday',
    hostName: 'Chloe Bennett',
    attendeesCount: 11,
    isToday: false
  }
];

export const INITIAL_ROOM_MESSAGES: Record<string, ChatMessage[]> = {
  grp_cs189: [
    {
      id: 'msg_1',
      roomId: 'grp_cs189',
      senderId: 'usr_2',
      senderName: 'Elena Rostova',
      senderAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
      content: 'Welcome everyone! Today we are working on HW3 Problem 2 (Lagrangian dual formulation for Soft-Margin SVMs).',
      timestamp: '4:02 PM'
    },
    {
      id: 'msg_2',
      roomId: 'grp_cs189',
      senderId: 'usr_curr_101',
      senderName: 'Alex Vance',
      senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      content: 'Hey Elena! Quick question: when calculating the KKT conditions, how are we bounding the alpha_i multipliers?',
      timestamp: '4:05 PM'
    },
    {
      id: 'msg_3',
      roomId: 'grp_cs189',
      senderId: 'usr_2',
      senderName: 'Elena Rostova',
      senderAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
      content: 'Great question! Remember for soft-margin SVM with slack variables, 0 <= alpha_i <= C. The upper bound C controls regularization penalty.',
      timestamp: '4:07 PM',
      isCodeSnippet: true,
      language: 'math'
    },
    {
      id: 'msg_4',
      roomId: 'grp_cs189',
      senderId: 'usr_3',
      senderName: 'Marcus Chen',
      senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      content: 'Starting the 25-min Pomodoro timer now so everyone can solve part (b)! Let us mute mics during focus.',
      timestamp: '4:09 PM'
    }
  ]
};

export const INITIAL_ROOM_NOTES: Record<string, StudyNote> = {
  grp_cs189: {
    id: 'note_cs189',
    roomId: 'grp_cs189',
    title: 'CS 189 Session Agenda & Problem Solving Notes',
    content: `# CS 189: Machine Learning Study Notes
**Date:** September 8, 2026 | **Host:** Elena Rostova

---

### Key Discussion Points:
1. **Support Vector Machines (Dual Formulation)**:
   - Primal problem minimizes ||w||^2 / 2 + C * sum(xi_i).
   - Dual maximizes sum(alpha_i) - 0.5 * sum(alpha_i * alpha_j * y_i * y_j * K(x_i, x_j)).
   - Constraints: 0 <= alpha_i <= C and sum(alpha_i * y_i) = 0.

2. **Kernel Trick Summary**:
   - Linear Kernel: K(x, z) = x^T z
   - Polynomial Kernel: K(x, z) = (x^T z + c)^d
   - Gaussian (RBF) Kernel: K(x, z) = exp(-gamma * ||x - z||^2)

3. **Homework 3 Action Items**:
   - [x] Review derivation in lecture slide 14
   - [ ] Implement SVM solver with Scikit-learn vs custom QP
   - [ ] Cross-validate on Spam dataset with C in {0.01, 0.1, 1, 10, 100}

*Tip: Keep your alpha vectors sparse! Only support vectors have alpha > 0.*`,
    lastUpdated: 'Just now',
    updatedBy: 'Elena Rostova'
  }
};

export const INITIAL_ROOM_PARTICIPANTS: Record<string, RoomParticipant[]> = {
  grp_cs189: [
    {
      id: 'usr_2',
      name: 'Elena Rostova',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
      role: 'Host',
      status: 'Focusing',
      micActive: true,
      videoActive: true
    },
    {
      id: 'usr_curr_101',
      name: 'Alex Vance (You)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      role: 'Peer',
      status: 'Focusing',
      micActive: false,
      videoActive: true
    },
    {
      id: 'usr_3',
      name: 'Marcus Chen',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
      role: 'Peer',
      status: 'Focusing',
      micActive: false,
      videoActive: false
    },
    {
      id: 'usr_5',
      name: 'Amina Al-Mansoor',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
      role: 'Peer',
      status: 'In Break',
      micActive: false,
      videoActive: false
    }
  ]
};
