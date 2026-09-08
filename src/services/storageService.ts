import { StudyGroup, ResourceItem, ScheduledSession, ChatMessage, StudyNote, User } from '../types';
import { 
  INITIAL_STUDY_GROUPS, 
  INITIAL_RESOURCES, 
  INITIAL_SCHEDULE, 
  INITIAL_ROOM_MESSAGES, 
  INITIAL_ROOM_NOTES, 
  CURRENT_USER 
} from './mockData';

const STORAGE_KEYS = {
  USER: 'campusstudy_user',
  GROUPS: 'campusstudy_groups',
  RESOURCES: 'campusstudy_resources',
  SCHEDULE: 'campusstudy_schedule',
  MESSAGES: 'campusstudy_messages',
  NOTES: 'campusstudy_notes',
  THEME: 'campusstudy_theme'
};

// LocalStorage Helper with fallback
function getStoredItem<T>(key: string, defaultVal: T): T {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultVal;
  } catch {
    return defaultVal;
  }
}

function setStoredItem<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.error('Storage error:', err);
  }
}

export const StorageService = {
  // User
  getUser: (): User => getStoredItem(STORAGE_KEYS.USER, CURRENT_USER),
  
  // Study Groups (Matches future Supabase 'study_groups' table)
  getGroups: (): StudyGroup[] => getStoredItem(STORAGE_KEYS.GROUPS, INITIAL_STUDY_GROUPS),
  
  getGroupById: (id: string): StudyGroup | undefined => {
    const groups = StorageService.getGroups();
    return groups.find(g => g.id === id);
  },

  createGroup: (newGroup: Omit<StudyGroup, 'id' | 'createdAt' | 'membersCount' | 'isJoined'>): StudyGroup => {
    const groups = StorageService.getGroups();
    const group: StudyGroup = {
      ...newGroup,
      id: `grp_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      membersCount: 1,
      isJoined: true
    };
    const updated = [group, ...groups];
    setStoredItem(STORAGE_KEYS.GROUPS, updated);
    return group;
  },

  toggleJoinGroup: (groupId: string): boolean => {
    const groups = StorageService.getGroups();
    let isJoinedNow = false;
    const updated = groups.map(g => {
      if (g.id === groupId) {
        isJoinedNow = !g.isJoined;
        return {
          ...g,
          isJoined: isJoinedNow,
          membersCount: isJoinedNow ? g.membersCount + 1 : Math.max(1, g.membersCount - 1)
        };
      }
      return g;
    });
    setStoredItem(STORAGE_KEYS.GROUPS, updated);
    return isJoinedNow;
  },

  // Resources (Matches future Supabase 'resources' table)
  getResources: (): ResourceItem[] => getStoredItem(STORAGE_KEYS.RESOURCES, INITIAL_RESOURCES),

  addResource: (newRes: Omit<ResourceItem, 'id' | 'downloads' | 'rating' | 'uploadDate'>): ResourceItem => {
    const resources = StorageService.getResources();
    const item: ResourceItem = {
      ...newRes,
      id: `res_${Date.now()}`,
      downloads: 1,
      rating: 5.0,
      uploadDate: 'Just now'
    };
    const updated = [item, ...resources];
    setStoredItem(STORAGE_KEYS.RESOURCES, updated);
    return item;
  },

  incrementDownload: (resId: string): void => {
    const resources = StorageService.getResources();
    const updated = resources.map(r => r.id === resId ? { ...r, downloads: r.downloads + 1 } : r);
    setStoredItem(STORAGE_KEYS.RESOURCES, updated);
  },

  rateResource: (resId: string, score: number): ResourceItem | undefined => {
    const resources = StorageService.getResources();
    let updatedItem: ResourceItem | undefined;
    const updated = resources.map(r => {
      if (r.id === resId) {
        const currentCount = r.ratingsCount || 1;
        const newCount = currentCount + 1;
        const newRating = Number(((r.rating * currentCount + score) / newCount).toFixed(1));
        updatedItem = { ...r, rating: newRating, ratingsCount: newCount };
        return updatedItem;
      }
      return r;
    });
    setStoredItem(STORAGE_KEYS.RESOURCES, updated);
    return updatedItem;
  },

  // Scheduled Sessions
  getSchedule: (): ScheduledSession[] => getStoredItem(STORAGE_KEYS.SCHEDULE, INITIAL_SCHEDULE),

  createScheduledSession: (newSession: Omit<ScheduledSession, 'id' | 'createdAt'>): ScheduledSession => {
    const schedule = StorageService.getSchedule();
    const session: ScheduledSession = {
      ...newSession,
      id: `sch_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updated = [session, ...schedule];
    setStoredItem(STORAGE_KEYS.SCHEDULE, updated);
    return session;
  },

  deleteScheduledSession: (sessionId: string): void => {
    const schedule = StorageService.getSchedule();
    const updated = schedule.filter(s => s.id !== sessionId);
    setStoredItem(STORAGE_KEYS.SCHEDULE, updated);
  },

  // Chat Messages (Matches future Supabase 'room_messages' table)
  getMessages: (roomId: string): ChatMessage[] => {
    const all = getStoredItem<Record<string, ChatMessage[]>>(STORAGE_KEYS.MESSAGES, INITIAL_ROOM_MESSAGES);
    return all[roomId] || [];
  },

  sendMessage: (roomId: string, content: string, isCodeSnippet = false): ChatMessage => {
    const all = getStoredItem<Record<string, ChatMessage[]>>(STORAGE_KEYS.MESSAGES, INITIAL_ROOM_MESSAGES);
    const roomMsgs = all[roomId] || [];
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      roomId,
      senderId: CURRENT_USER.id,
      senderName: CURRENT_USER.name,
      senderAvatar: CURRENT_USER.avatar,
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isCodeSnippet
    };
    all[roomId] = [...roomMsgs, newMsg];
    setStoredItem(STORAGE_KEYS.MESSAGES, all);
    return newMsg;
  },

  // Notes (Matches future Supabase 'study_notes' table)
  getNotes: (roomId: string): StudyNote => {
    const all = getStoredItem<Record<string, StudyNote>>(STORAGE_KEYS.NOTES, INITIAL_ROOM_NOTES);
    if (all[roomId]) return all[roomId];
    return {
      id: `note_${roomId}`,
      roomId,
      title: 'Shared Room Notes',
      content: '# Collaborative Study Notes\n\nType your shared notes and summaries here...',
      lastUpdated: 'Just now',
      updatedBy: CURRENT_USER.name
    };
  },

  saveNotes: (roomId: string, content: string, title?: string): StudyNote => {
    const all = getStoredItem<Record<string, StudyNote>>(STORAGE_KEYS.NOTES, INITIAL_ROOM_NOTES);
    const updated: StudyNote = {
      id: all[roomId]?.id || `note_${roomId}`,
      roomId,
      title: title || all[roomId]?.title || 'Shared Room Notes',
      content,
      lastUpdated: 'Just now',
      updatedBy: CURRENT_USER.name
    };
    all[roomId] = updated;
    setStoredItem(STORAGE_KEYS.NOTES, all);
    return updated;
  },

  // Theme
  getTheme: (): 'dark' | 'light' => {
    return (localStorage.getItem(STORAGE_KEYS.THEME) as 'dark' | 'light') || 'dark';
  },

  setTheme: (theme: 'dark' | 'light') => {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    document.documentElement.setAttribute('data-theme', theme);
  }
};
