import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, StudyGroup, ResourceItem, ScheduledSession } from '../types';
import { StorageService } from '../services/storageService';
import { SupabaseService } from '../services/supabaseService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface StudyContextProps {
  user: User;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  groups: StudyGroup[];
  joinedGroups: StudyGroup[];
  resources: ResourceItem[];
  schedule: ScheduledSession[];
  isLoading: boolean;
  refreshData: () => Promise<void>;
  createGroup: (newGroup: Omit<StudyGroup, 'id' | 'createdAt' | 'membersCount' | 'isJoined'>) => Promise<void>;
  toggleJoinGroup: (groupId: string) => Promise<void>;
  addResource: (newRes: Omit<ResourceItem, 'id' | 'downloads' | 'rating' | 'uploadDate'>) => Promise<void>;
  downloadResource: (resId: string) => Promise<void>;
  rateResource: (resId: string, score: number) => Promise<void>;
  createScheduleSession: (newSession: Omit<ScheduledSession, 'id' | 'createdAt'>) => Promise<void>;
  deleteScheduleSession: (sessionId: string) => Promise<void>;
}

const StudyContext = createContext<StudyContextProps | undefined>(undefined);

export const StudyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const { user: authUser } = useAuth();

  // Active user: prioritize Supabase authenticated user, fallback to guest profile
  const user: User = authUser || StorageService.getUser();

  const [theme, setThemeState] = useState<'dark' | 'light'>(StorageService.getTheme());
  const [groups, setGroups] = useState<StudyGroup[]>(StorageService.getGroups());
  const [resources, setResources] = useState<ResourceItem[]>(StorageService.getResources());
  const [schedule, setSchedule] = useState<ScheduledSession[]>(StorageService.getSchedule());
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Sync theme
  useEffect(() => {
    StorageService.setTheme(theme);
  }, [theme]);

  // Initial load from Supabase with fallback
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [fetchedGroups, fetchedResources, fetchedSchedule] = await Promise.all([
        SupabaseService.fetchGroups(user.id),
        SupabaseService.fetchResources(),
        SupabaseService.fetchSchedule()
      ]);
      setGroups(fetchedGroups);
      setResources(fetchedResources);
      setSchedule(fetchedSchedule);
    } catch (err) {
      console.warn('Initial data load notice:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setThemeState(nextTheme);
    StorageService.setTheme(nextTheme);
    showToast(`Switched to ${nextTheme} theme`, undefined, 'info');
  };

  const createGroup = async (newGroupData: Omit<StudyGroup, 'id' | 'createdAt' | 'membersCount' | 'isJoined'>) => {
    try {
      const created = await SupabaseService.createGroup(newGroupData, user.id);
      setGroups((prev) => [created, ...prev.filter((g) => g.id !== created.id)]);
      showToast('Study Group Created!', `${created.courseCode}: ${created.title}`, 'success');
    } catch (err) {
      console.error('Error creating group:', err);
      showToast('Error', 'Failed to create group', 'error');
    }
  };

  const toggleJoinGroup = async (groupId: string) => {
    try {
      const isNowJoined = await SupabaseService.toggleJoinGroup(groupId, user.id);
      setGroups((prev) =>
        prev.map((g) => {
          if (g.id === groupId) {
            return {
              ...g,
              isJoined: isNowJoined,
              membersCount: isNowJoined ? g.membersCount + 1 : Math.max(1, g.membersCount - 1)
            };
          }
          return g;
        })
      );
      const grp = groups.find((g) => g.id === groupId);
      if (isNowJoined) {
        showToast('Enrolled in Group', `You joined ${grp?.courseCode || 'the group'}`, 'success');
      } else {
        showToast('Left Group', `Removed from ${grp?.courseCode || 'the group'}`, 'info');
      }
    } catch (err) {
      console.error('Error toggling group:', err);
    }
  };

  const addResource = async (newResData: Omit<ResourceItem, 'id' | 'downloads' | 'rating' | 'uploadDate'>) => {
    try {
      const item = await SupabaseService.addResource(newResData);
      setResources((prev) => [item, ...prev.filter((r) => r.id !== item.id)]);
      showToast('Resource Shared!', `${item.title}`, 'success');
    } catch (err) {
      console.error('Error adding resource:', err);
    }
  };

  const downloadResource = async (resId: string) => {
    try {
      await SupabaseService.incrementDownload(resId);
      setResources((prev) =>
        prev.map((r) => (r.id === resId ? { ...r, downloads: r.downloads + 1 } : r))
      );
      showToast('Download Started', 'Preparing document for download...', 'success');
    } catch (err) {
      console.error('Error downloading resource:', err);
    }
  };

  const rateResource = async (resId: string, score: number) => {
    try {
      const updated = await SupabaseService.rateResource(resId, score);
      if (updated) {
        setResources((prev) =>
          prev.map((r) => (r.id === resId ? updated : r))
        );
      }
      showToast('Rating Submitted!', `Thank you for rating this resource ${score} ★`, 'success');
    } catch (err) {
      console.error('Error rating resource:', err);
    }
  };

  const createScheduleSession = async (newSession: Omit<ScheduledSession, 'id' | 'createdAt'>) => {
    try {
      const created = await SupabaseService.createScheduledSession(newSession);
      setSchedule((prev) => [created, ...prev.filter((s) => s.id !== created.id)]);
      showToast('Session Scheduled!', `${created.groupTitle} (${created.time})`, 'success');
    } catch (err) {
      console.error('Error scheduling session:', err);
      showToast('Error', 'Failed to schedule session', 'error');
    }
  };

  const deleteScheduleSession = async (sessionId: string) => {
    try {
      await SupabaseService.deleteScheduledSession(sessionId);
      setSchedule((prev) => prev.filter((s) => s.id !== sessionId));
      showToast('Session Cancelled', 'Study session has been removed from the schedule.', 'info');
    } catch (err) {
      console.error('Error deleting session:', err);
    }
  };

  const joinedGroups = groups.filter((g) => g.isJoined);

  return (
    <StudyContext.Provider
      value={{
        user,
        theme,
        toggleTheme,
        groups,
        joinedGroups,
        resources,
        schedule,
        isLoading,
        refreshData: loadData,
        createGroup,
        toggleJoinGroup,
        addResource,
        downloadResource,
        rateResource,
        createScheduleSession,
        deleteScheduleSession
      }}
    >
      {children}
    </StudyContext.Provider>
  );
};

export const useStudy = () => {
  const context = useContext(StudyContext);
  if (!context) {
    throw new Error('useStudy must be used within a StudyProvider');
  }
  return context;
};
