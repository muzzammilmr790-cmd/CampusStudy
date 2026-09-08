// CampusStudy Core TypeScript Data Types (Supabase-ready schema models)

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  university: string;
  college?: string;
  major: string;
  year: string;
  phoneNo?: string;
  bio?: string;
  skills?: string[];
  github?: string;
  linkedin?: string;
  website?: string;
  createdAt?: string;
}

export type SubjectCategory = 
  | 'Computer Science' 
  | 'Mathematics' 
  | 'Engineering' 
  | 'Natural Sciences' 
  | 'Business & Economics' 
  | 'Medicine & Health'
  | 'Humanities';

export interface StudyGroup {
  id: string;
  title: string;
  courseCode: string;
  subject: SubjectCategory;
  description: string;
  hostId: string;
  hostName: string;
  hostAvatar: string;
  membersCount: number;
  maxMembers: number;
  isLive: boolean;
  meetingSchedule: string;
  tags: string[];
  level: 'Undergraduate' | 'Graduate' | 'All Levels';
  coverGradient: string;
  isJoined?: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: string;
  isCodeSnippet?: boolean;
  language?: string;
}

export interface StudyNote {
  id: string;
  roomId: string;
  title: string;
  content: string;
  lastUpdated: string;
  updatedBy: string;
}

export type ResourceType = 'PDF' | 'Lecture Slides' | 'Cheatsheet' | 'Past Exam' | 'Summary Notes';

export interface ResourceItem {
  id: string;
  title: string;
  courseCode: string;
  subject: SubjectCategory;
  type: ResourceType;
  size: string;
  downloads: number;
  rating: number;
  ratingsCount?: number;
  author: string;
  uploadDate: string;
  description: string;
  fileUrl?: string;
  tags: string[];
}

export interface ScheduledSession {
  id: string;
  groupId: string;
  groupTitle: string;
  courseCode: string;
  time: string;
  date: string;
  day: string;
  hostName: string;
  attendeesCount: number;
  isToday: boolean;
  creatorId?: string;
  createdAt?: string;
}

export interface RoomParticipant {
  id: string;
  name: string;
  avatar: string;
  role: 'Host' | 'Moderator' | 'Peer';
  status: 'Focusing' | 'In Break' | 'Idle';
  micActive: boolean;
  videoActive: boolean;
}
