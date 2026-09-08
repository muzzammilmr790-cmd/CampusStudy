import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Session, User as SupabaseAuthUser } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';
import { User } from '../types';
import { StorageService } from '../services/storageService';
import { useToast } from './ToastContext';

interface AuthContextType {
  user: User | null;
  authUser: SupabaseAuthUser | null;
  session: Session | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (password: string) => Promise<{ success: boolean; error?: string }>;
  resendVerificationEmail: (email: string) => Promise<{ success: boolean; error?: string }>;
  sendPasswordResetEmail: (email: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Generate random friendly student avatar
const getRandomAvatar = (name: string) => {
  const seed = encodeURIComponent(name || 'student');
  return `https://api.dicebear.com/7.x/bottts/svg?seed=${seed}&backgroundColor=6366f1,06b6d4,10b981`;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { showToast } = useToast();
  const [session, setSession] = useState<Session | null>(null);
  const [authUser, setAuthUser] = useState<SupabaseAuthUser | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Helper to fetch or create public profile for a Supabase auth user
  const syncUserProfile = useCallback(async (sbUser: SupabaseAuthUser): Promise<User> => {
    const defaultName = sbUser.user_metadata?.name || sbUser.email?.split('@')[0] || 'Student Member';
    const defaultAvatar = sbUser.user_metadata?.avatar || getRandomAvatar(defaultName);

    try {
      // 1. Try to fetch existing profile from Supabase
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', sbUser.id)
        .maybeSingle();

      if (!error && data) {
        const studentProfile: User = {
          id: data.id,
          name: data.name || defaultName,
          email: data.email || sbUser.email || '',
          avatar: data.avatar || defaultAvatar,
          university: data.university || 'University Scholar',
          college: data.college || '',
          major: data.major || 'Computer Science & Tech',
          year: data.year || 'Undergraduate',
          phoneNo: data.phone_no || '',
          bio: data.bio || '',
          skills: Array.isArray(data.skills) ? data.skills : [],
          github: data.github || '',
          linkedin: data.linkedin || '',
          website: data.website || '',
          createdAt: data.created_at || new Date().toISOString()
        };
        return studentProfile;
      }

      // 2. If profile doesn't exist yet in public.profiles, create it
      const newProfilePayload = {
        id: sbUser.id,
        name: defaultName,
        email: sbUser.email || '',
        avatar: defaultAvatar,
        university: sbUser.user_metadata?.university || 'University Scholar',
        college: sbUser.user_metadata?.college || '',
        major: sbUser.user_metadata?.major || 'Computer Science & Engineering',
        year: sbUser.user_metadata?.year || 'Junior',
        phone_no: sbUser.user_metadata?.phone_no || '',
        bio: sbUser.user_metadata?.bio || 'Enthusiastic student exploring campus study rooms.',
        skills: sbUser.user_metadata?.skills || ['Computer Science', 'General Study'],
        github: sbUser.user_metadata?.github || '',
        linkedin: sbUser.user_metadata?.linkedin || '',
        website: sbUser.user_metadata?.website || ''
      };

      const { data: inserted, error: insertErr } = await supabase
        .from('profiles')
        .upsert(newProfilePayload, { onConflict: 'id' })
        .select()
        .single();

      if (!insertErr && inserted) {
        return {
          id: inserted.id,
          name: inserted.name,
          email: inserted.email,
          avatar: inserted.avatar,
          university: inserted.university,
          college: inserted.college || '',
          major: inserted.major,
          year: inserted.year,
          phoneNo: inserted.phone_no || '',
          bio: inserted.bio || '',
          skills: Array.isArray(inserted.skills) ? inserted.skills : [],
          github: inserted.github || '',
          linkedin: inserted.linkedin || '',
          website: inserted.website || '',
          createdAt: inserted.created_at
        };
      }

      // Fallback object if insert fails or offline
      return {
        id: sbUser.id,
        name: defaultName,
        email: sbUser.email || '',
        avatar: defaultAvatar,
        university: 'University Scholar',
        college: '',
        major: 'Computer Science',
        year: 'Student',
        phoneNo: '',
        bio: '',
        skills: [],
        github: '',
        linkedin: '',
        website: ''
      };
    } catch (err) {
      console.warn('Profile sync notice:', err);
      return {
        id: sbUser.id,
        name: defaultName,
        email: sbUser.email || '',
        avatar: defaultAvatar,
        university: 'University Scholar',
        college: '',
        major: 'Computer Science',
        year: 'Student',
        phoneNo: '',
        bio: '',
        skills: [],
        github: '',
        linkedin: '',
        website: ''
      };
    }
  }, []);

  // Initialize Auth state from Supabase
  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        setIsLoading(true);
        const { data: { session: initialSession } } = await supabase.auth.getSession();
        
        if (initialSession && initialSession.user && mounted) {
          setSession(initialSession);
          setAuthUser(initialSession.user);
          const profile = await syncUserProfile(initialSession.user);
          if (mounted) setUser(profile);
        } else if (mounted) {
          // Check if local guest user exists in storage
          setSession(null);
          setAuthUser(null);
          setUser(null);
        }
      } catch (err) {
        console.warn('Auth initialization notice:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    initAuth();

    // Listen for auth state changes (sign in, sign out, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      if (!mounted) return;

      if (currentSession && currentSession.user) {
        setSession(currentSession);
        setAuthUser(currentSession.user);
        const profile = await syncUserProfile(currentSession.user);
        if (mounted) setUser(profile);
      } else {
        setSession(null);
        setAuthUser(null);
        setUser(null);
      }
      setIsLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [syncUserProfile]);

  // Sign In with Email & Password
  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.session && data.user) {
        setSession(data.session);
        setAuthUser(data.user);
        const profile = await syncUserProfile(data.user);
        setUser(profile);
        showToast('Welcome Back!', `Signed in as ${profile.name}`, 'success');
        return { success: true };
      }

      return { success: false, error: 'Authentication failed. Please try again.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'An unexpected error occurred during sign in.' };
    } finally {
      setIsLoading(false);
    }
  };

  // Sign Up with Name, Email & Password
  const signUp = async (
    name: string, 
    email: string, 
    password: string
  ): Promise<{ success: boolean; error?: string; message?: string }> => {
    try {
      setIsLoading(true);
      const cleanName = name.trim();
      const cleanEmail = email.trim();
      const avatarUrl = getRandomAvatar(cleanName);

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: password,
        options: {
          data: {
            name: cleanName,
            avatar: avatarUrl,
            university: 'Campus University',
            major: 'Computer Science',
            year: '1st Year'
          }
        }
      });

      if (error) {
        return { success: false, error: error.message };
      }

      // If user session is returned immediately (email confirmation disabled in Supabase)
      if (data.session && data.user) {
        setSession(data.session);
        setAuthUser(data.user);
        const profile = await syncUserProfile(data.user);
        setUser(profile);
        showToast('Account Created!', `Welcome to CampusStudy, ${profile.name}!`, 'success');
        return { success: true };
      }

      // If email confirmation is required by Supabase project settings
      if (data.user && !data.session) {
        return { 
          success: true, 
          message: 'Account created! Please check your email inbox to verify your address before logging in.' 
        };
      }

      return { success: false, error: 'Unable to complete signup.' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Signup error encountered.' };
    } finally {
      setIsLoading(false);
    }
  };

  // Sign Out
  const signOut = async () => {
    try {
      setIsLoading(true);
      await supabase.auth.signOut();
      setSession(null);
      setAuthUser(null);
      setUser(null);
      showToast('Signed Out', 'You have been safely logged out.', 'info');
    } catch (err) {
      console.warn('Sign out notice:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Update Profile
  const updateProfile = async (data: Partial<User>): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'No authenticated user found.' };

    try {
      const updatedUser: User = { 
        ...user, 
        ...data,
        skills: data.skills !== undefined ? data.skills : (user.skills || [])
      };

      // Map to PostgreSQL snake_case columns
      const dbPayload = {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        university: updatedUser.university,
        college: updatedUser.college || '',
        major: updatedUser.major,
        year: updatedUser.year,
        phone_no: updatedUser.phoneNo || '',
        bio: updatedUser.bio || '',
        skills: updatedUser.skills || [],
        github: updatedUser.github || '',
        linkedin: updatedUser.linkedin || '',
        website: updatedUser.website || ''
      };
      
      const { error } = await supabase
        .from('profiles')
        .upsert(dbPayload, { onConflict: 'id' });

      if (error) {
        return { success: false, error: error.message };
      }

      // Also update Auth metadata if session is active
      try {
        await supabase.auth.updateUser({
          data: {
            name: updatedUser.name,
            avatar: updatedUser.avatar,
            university: updatedUser.university,
            college: updatedUser.college,
            major: updatedUser.major,
            year: updatedUser.year,
            phone_no: updatedUser.phoneNo,
            bio: updatedUser.bio,
            skills: updatedUser.skills,
            github: updatedUser.github,
            linkedin: updatedUser.linkedin,
            website: updatedUser.website
          }
        });
      } catch (authMetaErr) {
        // Non-fatal if metadata update has lag
      }

      setUser(updatedUser);
      showToast('Profile Updated', 'Your profile details have been saved successfully.', 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to update profile.' };
    }
  };

  // Update Account Password
  const updatePassword = async (newPassword: string): Promise<{ success: boolean; error?: string }> => {
    try {
      setIsLoading(true);
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        return { success: false, error: error.message };
      }

      showToast('Password Updated', 'Your security credentials have been updated securely.', 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to change password.' };
    } finally {
      setIsLoading(false);
    }
  };

  // Resend Email Confirmation Link
  const resendVerificationEmail = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim()
      });

      if (error) {
        return { success: false, error: error.message };
      }

      showToast('Confirmation Email Sent', `Verification link sent to ${email}`, 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to resend confirmation email.' };
    }
  };

  // Send Password Reset Recovery Email
  const sendPasswordResetEmail = async (email: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const redirectUrl = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectUrl
      });

      if (error) {
        return { success: false, error: error.message };
      }

      showToast('Reset Link Sent', `Password reset instructions sent to ${email}`, 'success');
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to send password reset email.' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authUser,
        session,
        isAuthenticated: !!user && !!session,
        isLoading,
        signIn,
        signUp,
        signOut,
        updateProfile,
        updatePassword,
        resendVerificationEmail,
        sendPasswordResetEmail
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
