import { supabase } from './supabaseClient';
import { StudyGroup, ResourceItem, ScheduledSession, ChatMessage, StudyNote, User, RoomParticipant } from '../types';
import { StorageService } from './storageService';
import { CURRENT_USER } from './mockData';

// Helper mappers between Supabase PostgreSQL (snake_case) and TypeScript UI models (camelCase)
const mapGroupFromDb = (row: any, isJoined = false): StudyGroup => ({
  id: row.id,
  title: row.title,
  courseCode: row.course_code,
  subject: row.subject,
  description: row.description || '',
  hostId: row.host_id || 'usr_anon',
  hostName: row.host_name || 'Academic Host',
  hostAvatar: row.host_avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  membersCount: row.members_count || 1,
  maxMembers: row.max_members || 15,
  isLive: !!row.is_live,
  meetingSchedule: row.meeting_schedule || 'TBA',
  tags: row.tags || [],
  level: row.level || 'Undergraduate',
  coverGradient: row.cover_gradient || 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
  isJoined,
  createdAt: row.created_at ? new Date(row.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
});

const mapResourceFromDb = (row: any): ResourceItem => ({
  id: row.id,
  title: row.title,
  courseCode: row.course_code,
  subject: row.subject,
  type: row.type,
  size: row.size || '1.0 MB',
  downloads: row.downloads || 0,
  rating: Number(row.rating) || 5.0,
  author: row.author || 'Student Contributor',
  uploadDate: row.upload_date || 'Recently',
  description: row.description || '',
  fileUrl: row.file_url,
  tags: row.tags || []
});

const mapScheduleFromDb = (row: any): ScheduledSession => ({
  id: row.id,
  groupId: row.group_id || '',
  groupTitle: row.group_title,
  courseCode: row.course_code,
  time: row.time,
  date: row.date,
  day: row.day,
  hostName: row.host_name || 'Academic Host',
  attendeesCount: row.attendees_count || 1,
  isToday: !!row.is_today,
  creatorId: row.creator_id,
  createdAt: row.created_at
});

const mapMessageFromDb = (row: any): ChatMessage => ({
  id: row.id,
  roomId: row.room_id,
  senderId: row.sender_id,
  senderName: row.sender_name,
  senderAvatar: row.sender_avatar,
  content: row.content,
  timestamp: row.timestamp || new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  isCodeSnippet: !!row.is_code_snippet,
  language: row.language
});

const mapNoteFromDb = (row: any): StudyNote => ({
  id: row.id,
  roomId: row.room_id,
  title: row.title,
  content: row.content,
  lastUpdated: row.last_updated || 'Just now',
  updatedBy: row.updated_by || 'Collaborator'
});

export const SupabaseService = {
  // -------------------------------------------------------------
  // STUDY GROUPS
  // -------------------------------------------------------------
  fetchGroups: async (currentUserId: string = CURRENT_USER.id): Promise<StudyGroup[]> => {
    try {
      const { data: groupsData, error: groupsError } = await supabase
        .from('study_groups')
        .select('*')
        .order('created_at', { ascending: false });

      if (groupsError || !groupsData || groupsData.length === 0) {
        if (groupsError) console.info('Supabase study_groups note (fallback active):', groupsError.message);
        return StorageService.getGroups();
      }

      // Fetch user's joined group IDs
      let joinedIds = new Set<string>();
      try {
        const { data: memberData } = await supabase
          .from('group_members')
          .select('group_id')
          .eq('user_id', currentUserId);
        if (memberData) {
          joinedIds = new Set(memberData.map((m: any) => m.group_id));
        }
      } catch {
        // Continue if membership table is empty
      }

      return groupsData.map((row) => mapGroupFromDb(row, joinedIds.has(row.id)));
    } catch (err) {
      console.warn('Supabase fetchGroups fallback:', err);
      return StorageService.getGroups();
    }
  },

  createGroup: async (
    newGroup: Omit<StudyGroup, 'id' | 'createdAt' | 'membersCount' | 'isJoined'>,
    currentUserId: string = CURRENT_USER.id
  ): Promise<StudyGroup> => {
    const groupId = `grp_${Date.now()}`;
    const dbPayload = {
      id: groupId,
      title: newGroup.title,
      course_code: newGroup.courseCode,
      subject: newGroup.subject,
      description: newGroup.description,
      host_id: newGroup.hostId || currentUserId,
      host_name: newGroup.hostName,
      host_avatar: newGroup.hostAvatar,
      members_count: 1,
      max_members: newGroup.maxMembers,
      is_live: newGroup.isLive,
      meeting_schedule: newGroup.meetingSchedule,
      tags: newGroup.tags,
      level: newGroup.level,
      cover_gradient: newGroup.coverGradient
    };

    try {
      const { data, error } = await supabase.from('study_groups').insert([dbPayload]).select().single();
      if (!error && data) {
        // Also register membership
        await supabase.from('group_members').insert([
          { id: `mem_${Date.now()}`, group_id: groupId, user_id: currentUserId }
        ]);
        return mapGroupFromDb(data, true);
      }
    } catch (err) {
      console.warn('Supabase createGroup failed, falling back to local storage:', err);
    }
    return StorageService.createGroup(newGroup);
  },

  toggleJoinGroup: async (groupId: string, currentUserId: string = CURRENT_USER.id): Promise<boolean> => {
    try {
      // Check current membership
      const { data: existing } = await supabase
        .from('group_members')
        .select('id')
        .eq('group_id', groupId)
        .eq('user_id', currentUserId)
        .maybeSingle();

      if (existing) {
        // Leave group
        await supabase.from('group_members').delete().eq('id', existing.id);
        const { data: grp } = await supabase.from('study_groups').select('members_count').eq('id', groupId).single();
        if (grp) {
          await supabase.from('study_groups').update({ members_count: Math.max(1, (grp.members_count || 1) - 1) }).eq('id', groupId);
        }
        return false;
      } else {
        // Join group
        await supabase.from('group_members').insert([
          { id: `mem_${Date.now()}`, group_id: groupId, user_id: currentUserId }
        ]);
        const { data: grp } = await supabase.from('study_groups').select('members_count').eq('id', groupId).single();
        if (grp) {
          await supabase.from('study_groups').update({ members_count: (grp.members_count || 1) + 1 }).eq('id', groupId);
        }
        return true;
      }
    } catch (err) {
      console.warn('Supabase toggleJoinGroup fallback:', err);
      return StorageService.toggleJoinGroup(groupId);
    }
  },

  // -------------------------------------------------------------
  // RESOURCES & SUPABASE STORAGE
  // -------------------------------------------------------------
  fetchResources: async (): Promise<ResourceItem[]> => {
    try {
      const { data, error } = await supabase
        .from('resources')
        .select('*')
        .order('created_at', { ascending: false });

      if (error || !data || data.length === 0) {
        if (error) console.info('Supabase resources note (fallback active):', error.message);
        return StorageService.getResources();
      }
      return data.map(mapResourceFromDb);
    } catch (err) {
      console.warn('Supabase fetchResources fallback:', err);
      return StorageService.getResources();
    }
  },

  ALLOWED_RESOURCE_EXTENSIONS: ['pdf', 'docx', 'doc', 'pptx', 'ppt', 'txt', 'md', 'zip', 'png', 'jpg', 'jpeg', 'webp'],
  MAX_RESOURCE_FILE_SIZE: 15 * 1024 * 1024, // 15 MB

  validateResourceFile: (file: File): { valid: boolean; error?: string } => {
    const fileExt = (file.name.split('.').pop() || '').toLowerCase();
    if (!SupabaseService.ALLOWED_RESOURCE_EXTENSIONS.includes(fileExt)) {
      return {
        valid: false,
        error: `Unsupported file format (.${fileExt}). Please upload PDF, Word, PowerPoint, Markdown, Text, Image or Zip files.`
      };
    }
    if (file.size > SupabaseService.MAX_RESOURCE_FILE_SIZE) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
      return {
        valid: false,
        error: `File is too large (${sizeMb} MB). Maximum upload size allowed is 15 MB.`
      };
    }
    return { valid: true };
  },

  uploadResourceFile: async (file: File): Promise<string | null> => {
    const validation = SupabaseService.validateResourceFile(file);
    if (!validation.valid) {
      console.warn('Resource upload rejected by validation:', validation.error);
      return null;
    }

    try {
      const fileExt = file.name.split('.').pop()?.toLowerCase() || 'pdf';
      const cleanBaseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 30);
      const fileName = `${Date.now()}_${cleanBaseName}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { data, error } = await supabase.storage
        .from('campusstudy-resources')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (error) {
        console.warn('Supabase Storage upload warning:', error.message);
        return null;
      }

      const { data: publicUrlData } = supabase.storage
        .from('campusstudy-resources')
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl;
    } catch (err) {
      console.warn('Upload error:', err);
      return null;
    }
  },

  addResource: async (
    newRes: Omit<ResourceItem, 'id' | 'downloads' | 'rating' | 'uploadDate'>
  ): Promise<ResourceItem> => {
    const resId = `res_${Date.now()}`;
    const dbPayload = {
      id: resId,
      title: newRes.title,
      course_code: newRes.courseCode,
      subject: newRes.subject,
      type: newRes.type,
      size: newRes.size || '2.4 MB',
      downloads: 1,
      rating: 5.0,
      author: newRes.author || CURRENT_USER.name,
      upload_date: 'Just now',
      description: newRes.description,
      file_url: newRes.fileUrl,
      tags: newRes.tags
    };

    try {
      const { data, error } = await supabase.from('resources').insert([dbPayload]).select().single();
      if (!error && data) {
        return mapResourceFromDb(data);
      }
    } catch (err) {
      console.warn('Supabase addResource fallback:', err);
    }
    return StorageService.addResource(newRes);
  },

  incrementDownload: async (resId: string): Promise<void> => {
    try {
      const { data: current } = await supabase.from('resources').select('downloads').eq('id', resId).single();
      if (current) {
        await supabase.from('resources').update({ downloads: (current.downloads || 0) + 1 }).eq('id', resId);
        return;
      }
    } catch (err) {
      console.warn('Supabase incrementDownload fallback:', err);
    }
    StorageService.incrementDownload(resId);
  },

  rateResource: async (resId: string, score: number): Promise<ResourceItem | undefined> => {
    try {
      const { data: current } = await supabase.from('resources').select('rating, downloads').eq('id', resId).single();
      if (current) {
        const currentRating = Number(current.rating) || 5.0;
        // Simple smoothing formula for score update
        const newRating = Number(((currentRating * 4 + score) / 5).toFixed(1));
        const { data: updated, error } = await supabase
          .from('resources')
          .update({ rating: newRating })
          .eq('id', resId)
          .select()
          .single();

        if (!error && updated) {
          return mapResourceFromDb(updated);
        }
      }
    } catch (err) {
      console.warn('Supabase rateResource fallback:', err);
    }
    return StorageService.rateResource(resId, score);
  },

  // -------------------------------------------------------------
  // SCHEDULED SESSIONS
  // -------------------------------------------------------------
  fetchSchedule: async (): Promise<ScheduledSession[]> => {
    try {
      const { data, error } = await supabase
        .from('scheduled_sessions')
        .select('*')
        .order('created_at', { ascending: true });

      if (error || !data || data.length === 0) {
        if (error) console.info('Supabase scheduled_sessions note (fallback active):', error.message);
        return StorageService.getSchedule();
      }
      return data.map(mapScheduleFromDb);
    } catch (err) {
      console.warn('Supabase fetchSchedule fallback:', err);
      return StorageService.getSchedule();
    }
  },

  createScheduledSession: async (
    newSession: Omit<ScheduledSession, 'id' | 'createdAt'>
  ): Promise<ScheduledSession> => {
    const sessionId = `sch_${Date.now()}`;
    const dbPayload = {
      id: sessionId,
      group_id: newSession.groupId,
      group_title: newSession.groupTitle,
      course_code: newSession.courseCode,
      time: newSession.time,
      date: newSession.date,
      day: newSession.day,
      host_name: newSession.hostName,
      attendees_count: newSession.attendeesCount || 1,
      is_today: !!newSession.isToday
    };

    try {
      const { data, error } = await supabase.from('scheduled_sessions').insert([dbPayload]).select().single();
      if (!error && data) {
        return mapScheduleFromDb(data);
      }
    } catch (err) {
      console.warn('Supabase createScheduledSession fallback:', err);
    }
    return StorageService.createScheduledSession(newSession);
  },

  deleteScheduledSession: async (sessionId: string): Promise<void> => {
    try {
      await supabase.from('scheduled_sessions').delete().eq('id', sessionId);
    } catch (err) {
      console.warn('Supabase deleteScheduledSession fallback:', err);
    }
    StorageService.deleteScheduledSession(sessionId);
  },

  // -------------------------------------------------------------
  // ROOM MESSAGES & REALTIME SUBSCRIPTION
  // -------------------------------------------------------------
  fetchMessages: async (roomId: string): Promise<ChatMessage[]> => {
    try {
      const { data, error } = await supabase
        .from('room_messages')
        .select('*')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });

      if (error || !data || data.length === 0) {
        return StorageService.getMessages(roomId);
      }
      return data.map(mapMessageFromDb);
    } catch (err) {
      return StorageService.getMessages(roomId);
    }
  },

  sendMessage: async (
    roomId: string,
    content: string,
    isCodeSnippet = false,
    language?: string,
    user: User = CURRENT_USER
  ): Promise<ChatMessage> => {
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      roomId,
      senderId: user.id,
      senderName: user.name,
      senderAvatar: user.avatar,
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isCodeSnippet,
      language
    };

    const dbPayload = {
      id: newMsg.id,
      room_id: roomId,
      sender_id: user.id,
      sender_name: user.name,
      sender_avatar: user.avatar,
      content,
      timestamp: newMsg.timestamp,
      is_code_snippet: isCodeSnippet,
      language: language || null
    };

    try {
      const { data, error } = await supabase.from('room_messages').insert([dbPayload]).select().single();
      if (!error && data) {
        return mapMessageFromDb(data);
      }
    } catch (err) {
      console.warn('Supabase sendMessage fallback:', err);
    }
    return StorageService.sendMessage(roomId, content, isCodeSnippet);
  },

  subscribeToRoomMessages: (roomId: string, onNewMessage: (msg: ChatMessage) => void) => {
    const channelName = `room_messages:${roomId}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'room_messages',
          filter: `room_id=eq.${roomId}`
        },
        (payload) => {
          if (payload.new) {
            onNewMessage(mapMessageFromDb(payload.new));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  // -------------------------------------------------------------
  // STUDY NOTES & REALTIME SYNC
  // -------------------------------------------------------------
  fetchNotes: async (roomId: string): Promise<StudyNote> => {
    try {
      const { data, error } = await supabase
        .from('study_notes')
        .select('*')
        .eq('room_id', roomId)
        .maybeSingle();

      if (error || !data) {
        return StorageService.getNotes(roomId);
      }
      return mapNoteFromDb(data);
    } catch (err) {
      return StorageService.getNotes(roomId);
    }
  },

  saveNotes: async (roomId: string, content: string, title?: string, updatedBy: string = CURRENT_USER.name): Promise<StudyNote> => {
    const noteId = `note_${roomId}`;
    const noteTitle = title || 'Shared Room Notes';
    const dbPayload = {
      id: noteId,
      room_id: roomId,
      title: noteTitle,
      content,
      last_updated: 'Just now',
      updated_by: updatedBy,
      updated_at: new Date().toISOString()
    };

    try {
      const { data, error } = await supabase
        .from('study_notes')
        .upsert(dbPayload, { onConflict: 'room_id' })
        .select()
        .single();

      if (!error && data) {
        return mapNoteFromDb(data);
      }
    } catch (err) {
      console.warn('Supabase saveNotes fallback:', err);
    }
    return StorageService.saveNotes(roomId, content, title);
  },

  subscribeToRoomNotes: (roomId: string, onNoteUpdate: (note: StudyNote) => void) => {
    const channelName = `study_notes:${roomId}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'study_notes',
          filter: `room_id=eq.${roomId}`
        },
        (payload) => {
          if (payload.new) {
            onNoteUpdate(mapNoteFromDb(payload.new));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  // -------------------------------------------------------------
  // REALTIME ROOM PRESENCE
  // -------------------------------------------------------------
  subscribeToRoomPresence: (
    roomId: string,
    currentUser: User,
    onPresenceSync: (participants: RoomParticipant[]) => void
  ) => {
    const channelName = `room_presence:${roomId}`;
    const presenceChannel = supabase.channel(channelName, {
      config: {
        presence: {
          key: currentUser.id
        }
      }
    });

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        const liveParticipants: RoomParticipant[] = [];

        Object.keys(state).forEach((key) => {
          const userPresences = state[key] as any[];
          userPresences.forEach((p) => {
            if (p && p.id) {
              liveParticipants.push({
                id: p.id,
                name: p.name || 'Anonymous Student',
                avatar: p.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
                role: p.role || 'Peer',
                status: p.status || 'Focusing',
                micActive: !!p.micActive,
                videoActive: !!p.videoActive
              });
            }
          });
        });

        if (liveParticipants.length > 0) {
          onPresenceSync(liveParticipants);
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            id: currentUser.id,
            name: currentUser.name,
            avatar: currentUser.avatar,
            role: 'Peer',
            status: 'Focusing',
            micActive: false,
            videoActive: true
          });
        }
      });

    return () => {
      presenceChannel.untrack().finally(() => {
        supabase.removeChannel(presenceChannel);
      });
    };
  }
};
