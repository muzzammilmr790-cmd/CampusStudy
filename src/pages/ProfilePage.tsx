import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStudy } from '../context/StudyContext';
import { useToast } from '../context/ToastContext';
import {
  User as UserIcon,
  GraduationCap,
  Building2,
  Mail,
  Phone,
  Sparkles,
  Github,
  Linkedin,
  Globe,
  Award,
  Flame,
  ShieldCheck,
  KeyRound,
  Clock,
  Save,
  RotateCcw,
  Camera,
  Check,
  AlertCircle,
  X,
  BookOpen,
  Users,
  LogOut,
  ChevronRight,
  Shuffle
} from 'lucide-react';

type ProfileTab = 'academic' | 'skills-social' | 'activity' | 'security';

const POPULAR_SKILL_SUGGESTIONS = [
  'Machine Learning',
  'Data Structures',
  'Algorithms',
  'Calculus & Linear Algebra',
  'Web Development',
  'Organic Chemistry',
  'Operating Systems',
  'Microeconomics',
  'Artificial Intelligence',
  'Physics & Quantum Mechanics',
  'Molecular Biology',
  'System Design'
];

const YEAR_OPTIONS = [
  '1st Year (Freshman)',
  '2nd Year (Sophomore)',
  '3rd Year (Junior)',
  '4th Year (Senior)',
  'Graduate / Master’s Candidate',
  'PhD / Doctoral Scholar'
];

const AVATAR_STYLES = [
  { id: 'bottts', name: 'Bottts (Robots)' },
  { id: 'adventurer', name: 'Adventurer' },
  { id: 'lorelei', name: 'Lorelei (Illustrated)' },
  { id: 'fun-emoji', name: 'Fun Emoji' },
  { id: 'thumbs', name: 'Thumbs Up' },
  { id: 'identicon', name: 'Geometric Identicon' }
];

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, authUser, updateProfile, updatePassword, signOut } = useAuth();
  const { groups, resources } = useStudy();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<ProfileTab>('academic');
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    university: '',
    college: '',
    major: '',
    year: '',
    phoneNo: '',
    bio: '',
    avatar: '',
    skills: [] as string[],
    github: '',
    linkedin: '',
    website: ''
  });

  // Skills input helper
  const [skillInput, setSkillInput] = useState('');

  // Avatar Modal State
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [selectedAvatarStyle, setSelectedAvatarStyle] = useState('adventurer');
  const [avatarSeed, setAvatarSeed] = useState('');
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  // Password Change State
  const [passwordState, setPasswordState] = useState({
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  // Initialize form state when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        university: user.university || '',
        college: user.college || '',
        major: user.major || '',
        year: user.year || '3rd Year (Junior)',
        phoneNo: user.phoneNo || '',
        bio: user.bio || '',
        avatar: user.avatar || '',
        skills: user.skills || [],
        github: user.github || '',
        linkedin: user.linkedin || '',
        website: user.website || ''
      });
      setAvatarSeed(user.name || 'student');
      setHasChanges(false);
    }
  }, [user]);

  const handleInputChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleAddSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (!trimmed) return;
    if (formData.skills.includes(trimmed)) {
      showToast('Already Added', `"${trimmed}" is already in your skills list.`, 'info');
      return;
    }
    if (formData.skills.length >= 15) {
      showToast('Limit Reached', 'You can add up to 15 skills & study interests.', 'warning');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      skills: [...prev.skills, trimmed]
    }));
    setSkillInput('');
    setHasChanges(true);
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove)
    }));
    setHasChanges(true);
  };

  const handleReset = () => {
    if (!user) return;
    setFormData({
      name: user.name || '',
      university: user.university || '',
      college: user.college || '',
      major: user.major || '',
      year: user.year || '3rd Year (Junior)',
      phoneNo: user.phoneNo || '',
      bio: user.bio || '',
      avatar: user.avatar || '',
      skills: user.skills || [],
      github: user.github || '',
      linkedin: user.linkedin || '',
      website: user.website || ''
    });
    setHasChanges(false);
    showToast('Changes Discarded', 'Profile changes have been reset.', 'info');
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Required Field', 'Please enter your full name.', 'warning');
      return;
    }

    try {
      setIsSaving(true);
      const res = await updateProfile({
        name: formData.name.trim(),
        university: formData.university.trim() || 'University Scholar',
        college: formData.college.trim(),
        major: formData.major.trim() || 'Computer Science',
        year: formData.year,
        phoneNo: formData.phoneNo.trim(),
        bio: formData.bio.trim(),
        avatar: formData.avatar,
        skills: formData.skills,
        github: formData.github.trim(),
        linkedin: formData.linkedin.trim(),
        website: formData.website.trim()
      });

      if (res.success) {
        setHasChanges(false);
      } else {
        showToast('Update Failed', res.error || 'Unable to update profile.', 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message || 'An unexpected error occurred.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleApplyGeneratedAvatar = (style: string, seed: string) => {
    const generatedUrl = `https://api.dicebear.com/7.x/${style}/svg?seed=${encodeURIComponent(seed)}&backgroundColor=6366f1,06b6d4,10b981,8b5cf6`;
    handleInputChange('avatar', generatedUrl);
    setAvatarModalOpen(false);
    showToast('Avatar Updated', 'New avatar preview applied! Click Save Changes to keep it.', 'success');
  };

  const handleApplyCustomUrlAvatar = () => {
    if (!customAvatarUrl.trim()) return;
    handleInputChange('avatar', customAvatarUrl.trim());
    setAvatarModalOpen(false);
    showToast('Avatar Updated', 'Custom avatar image applied! Click Save Changes to keep it.', 'success');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwordState.newPassword) {
      showToast('Required', 'Please enter your new password.', 'warning');
      return;
    }
    if (passwordState.newPassword.length < 6) {
      showToast('Too Short', 'Password must be at least 6 characters long.', 'warning');
      return;
    }
    if (passwordState.newPassword !== passwordState.confirmPassword) {
      showToast('Mismatch', 'New passwords do not match.', 'error');
      return;
    }

    try {
      setPasswordLoading(true);
      const res = await updatePassword(passwordState.newPassword);
      if (res.success) {
        setPasswordState({ newPassword: '', confirmPassword: '' });
      } else {
        showToast('Password Error', res.error || 'Failed to change password.', 'error');
      }
    } catch (err: any) {
      showToast('Error', err.message || 'Could not update password.', 'error');
    } finally {
      setPasswordLoading(false);
    }
  };

  const joinedGroups = groups.filter((g) => g.isJoined);
  const userResources = resources.filter((r) => r.author === user?.name || (user?.id && (r as any).uploaderId === user.id));

  const isEarlyPioneer = true;
  const isVaultContributor = userResources.length > 0;
  const isActiveScholar = joinedGroups.length >= 2;
  const isVerifiedScholar = !!user?.university;

  return (
    <div style={{ padding: '2.5rem 0 5rem 0', minHeight: 'calc(100vh - 140px)' }}>
      <div className="container" style={{ maxWidth: '1100px' }}>

        {/* Floating Unsaved Changes Alert Bar */}
        {hasChanges && (
          <div
            className="glass-panel"
            style={{
              position: 'sticky',
              top: '80px',
              zIndex: 90,
              padding: '0.85rem 1.25rem',
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '1.5rem',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              backgroundColor: 'rgba(245, 158, 11, 0.12)',
              backdropFilter: 'blur(16px)',
              animation: 'fadeIn 0.2s ease-out'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <AlertCircle size={20} color="#f59e0b" />
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                You have unsaved changes in your profile.
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <button
                onClick={handleReset}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '0.85rem' }}
                disabled={isSaving}
              >
                <RotateCcw size={14} />
                <span>Discard</span>
              </button>
              <button
                onClick={() => handleSaveProfile()}
                className="btn btn-primary btn-sm"
                style={{ fontSize: '0.85rem' }}
                disabled={isSaving}
              >
                <Save size={14} />
                <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </div>
        )}

        {/* HERO PROFILE BANNER */}
        <div
          className="glass-card"
          style={{
            position: 'relative',
            overflow: 'hidden',
            marginBottom: '2rem',
            padding: '0'
          }}
        >
          {/* Top Gradient Artwork */}
          <div
            style={{
              height: '140px',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.85) 0%, rgba(6, 182, 212, 0.75) 50%, rgba(139, 92, 246, 0.85) 100%)',
              position: 'relative'
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.2) 1px, transparent 1px)',
                backgroundSize: '16px 16px',
                opacity: 0.5
              }}
            />
          </div>

          {/* Profile Details Header */}
          <div
            style={{
              padding: '0 2rem 2rem 2rem',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1.5rem',
              marginTop: '-50px',
              position: 'relative'
            }}
          >
            {/* Left: Avatar and Identity */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.5rem', flexWrap: 'wrap' }}>
              {/* Avatar with Camera Button */}
              <div style={{ position: 'relative' }}>
                <div
                  style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    border: '4px solid var(--bg-primary)',
                    backgroundColor: 'var(--bg-tertiary)',
                    overflow: 'hidden',
                    boxShadow: 'var(--shadow-lg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <img
                    src={formData.avatar || user?.avatar}
                    alt={formData.name || 'Student Avatar'}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(formData.name || 'student')}`;
                    }}
                  />
                </div>
                <button
                  onClick={() => setAvatarModalOpen(true)}
                  style={{
                    position: 'absolute',
                    bottom: '2px',
                    right: '2px',
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--accent-primary)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid var(--bg-primary)',
                    boxShadow: 'var(--shadow-sm)',
                    cursor: 'pointer',
                    transition: 'transform 0.15s ease'
                  }}
                  title="Change Avatar Style"
                  aria-label="Change Avatar"
                >
                  <Camera size={16} />
                </button>
              </div>

              {/* Student Name & Badges */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: '1.65rem', fontWeight: 800 }}>{formData.name || 'Student Member'}</h1>
                  <span className="badge badge-indigo" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                    <ShieldCheck size={13} />
                    Verified Scholar
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    <GraduationCap size={16} color="var(--accent-primary)" />
                    <span>{formData.university || 'Campus University'}</span>
                  </div>
                  {formData.college && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <Building2 size={15} color="var(--accent-secondary)" />
                      <span>{formData.college}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <BookOpen size={15} color="var(--accent-emerald)" />
                    <span>{formData.major || 'Computer Science'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Quick Stats Counter */}
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div
                style={{
                  padding: '0.65rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                  minWidth: '90px'
                }}
              >
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-primary)' }}>
                  {joinedGroups.length}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Joined Rooms
                </div>
              </div>

              <div
                style={{
                  padding: '0.65rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                  minWidth: '90px'
                }}
              >
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-secondary)' }}>
                  {userResources.length}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Vault Notes
                </div>
              </div>

              <div
                style={{
                  padding: '0.65rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                  minWidth: '90px'
                }}
              >
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.2rem' }}>
                  <Flame size={18} /> 7d
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Study Streak
                </div>
              </div>
            </div>
          </div>

          {/* TAB NAVIGATION HEADER */}
          <div
            style={{
              display: 'flex',
              borderTop: '1px solid var(--border-glass)',
              backgroundColor: 'var(--bg-tertiary)',
              padding: '0 1.5rem',
              overflowX: 'auto'
            }}
          >
            <button
              onClick={() => setActiveTab('academic')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem 1.25rem',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: activeTab === 'academic' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                borderBottom: activeTab === 'academic' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                whiteSpace: 'nowrap'
              }}
            >
              <GraduationCap size={18} />
              <span>Academic & Personal</span>
            </button>

            <button
              onClick={() => setActiveTab('skills-social')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem 1.25rem',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: activeTab === 'skills-social' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                borderBottom: activeTab === 'skills-social' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                whiteSpace: 'nowrap'
              }}
            >
              <Sparkles size={18} />
              <span>Skills & Social Links</span>
            </button>

            <button
              onClick={() => setActiveTab('activity')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem 1.25rem',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: activeTab === 'activity' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                borderBottom: activeTab === 'activity' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                whiteSpace: 'nowrap'
              }}
            >
              <Award size={18} />
              <span>My Activity & Badges</span>
            </button>

            <button
              onClick={() => setActiveTab('security')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem 1.25rem',
                fontSize: '0.9rem',
                fontWeight: 600,
                color: activeTab === 'security' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                borderBottom: activeTab === 'security' ? '2px solid var(--accent-primary)' : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                whiteSpace: 'nowrap'
              }}
            >
              <ShieldCheck size={18} />
              <span>Account & Security</span>
            </button>
          </div>
        </div>

        {/* TAB CONTENTS */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>

          {/* TAB 1: ACADEMIC & PERSONAL DETAILS */}
          {activeTab === 'academic' && (
            <form onSubmit={handleSaveProfile} className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ marginBottom: '1.75rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  Academic Credentials & Contact Information
                </h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Manage your university institution, college faculty, academic status, and verified contact info.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
                {/* Full Name */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                    Full Name <span style={{ color: 'var(--accent-rose)' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      className="input-field"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g. Alex Vance"
                      required
                    />
                  </div>
                </div>

                {/* Email Address (Read-Only) */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      Email Address
                    </label>
                    <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>
                      <Check size={10} /> Verified
                    </span>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="email"
                      className="input-field"
                      value={user?.email || authUser?.email || ''}
                      disabled
                      style={{
                        backgroundColor: 'rgba(0, 0, 0, 0.15)',
                        cursor: 'not-allowed',
                        color: 'var(--text-secondary)'
                      }}
                    />
                    <Mail size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                    Email is linked to your Supabase Auth account.
                  </span>
                </div>

                {/* University */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                    University / Institution <span style={{ color: 'var(--accent-rose)' }}>*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      className="input-field"
                      value={formData.university}
                      onChange={(e) => handleInputChange('university', e.target.value)}
                      placeholder="e.g. UC Berkeley, Stanford, Harvard, MIT"
                      required
                    />
                    <GraduationCap size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                {/* College / Department */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                    College / Faculty / Campus Institute
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="text"
                      className="input-field"
                      value={formData.college}
                      onChange={(e) => handleInputChange('college', e.target.value)}
                      placeholder="e.g. College of Letters & Science, EECS Dept."
                    />
                    <Building2 size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                </div>

                {/* Major / Degree Program */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                    Major / Field of Study
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.major}
                    onChange={(e) => handleInputChange('major', e.target.value)}
                    placeholder="e.g. Computer Science & Artificial Intelligence"
                  />
                </div>

                {/* Academic Year */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                    Academic Year / Standing
                  </label>
                  <select
                    className="input-field"
                    value={formData.year}
                    onChange={(e) => handleInputChange('year', e.target.value)}
                    style={{ cursor: 'pointer' }}
                  >
                    {YEAR_OPTIONS.map((yr) => (
                      <option key={yr} value={yr} style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Phone Number */}
                <div style={{ gridColumn: 'span 1' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                    Phone / Mobile Number
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="tel"
                      className="input-field"
                      value={formData.phoneNo}
                      onChange={(e) => handleInputChange('phoneNo', e.target.value)}
                      placeholder="e.g. +91 98765...."
                    />
                    <Phone size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                    Used for peer study invitations and SMS schedule reminders.
                  </span>
                </div>
              </div>

              {/* Bio / About Me */}
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                  <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Student Bio / About Me
                  </label>
                  <span style={{ fontSize: '0.75rem', color: formData.bio.length > 300 ? 'var(--accent-rose)' : 'var(--text-muted)' }}>
                    {formData.bio.length}/350 characters
                  </span>
                </div>
                <textarea
                  className="input-field"
                  rows={4}
                  value={formData.bio}
                  maxLength={350}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  placeholder="Share a quick summary about what you are studying, topics you're currently exploring, or study group preferences..."
                  style={{ resize: 'vertical' }}
                />
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-secondary"
                  disabled={!hasChanges || isSaving}
                >
                  <RotateCcw size={16} />
                  <span>Discard Changes</span>
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSaving}
                >
                  <Save size={16} />
                  <span>{isSaving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: SKILLS & SOCIAL PROFILES */}
          {activeTab === 'skills-social' && (
            <form onSubmit={handleSaveProfile} className="glass-card" style={{ padding: '2rem' }}>
              <div style={{ marginBottom: '1.75rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                  Academic Skills & Social Presence
                </h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Highlight subjects you excel at and connect your developer or professional social profiles.
                </p>
              </div>

              {/* Skills Tag Management */}
              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                  Academic Subjects & Skills of Interest ({formData.skills.length}/15)
                </label>

                {/* Current Skills Badges */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem', minHeight: '38px', padding: '0.5rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  {formData.skills.length === 0 ? (
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', padding: '0.2rem 0.5rem' }}>
                      No skills added yet. Type a subject below or click popular suggestions!
                    </span>
                  ) : (
                    formData.skills.map((skill) => (
                      <span
                        key={skill}
                        className="badge badge-indigo"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.35rem 0.75rem',
                          fontSize: '0.85rem',
                          textTransform: 'none',
                          letterSpacing: 'normal'
                        }}
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'none',
                            border: 'none',
                            color: 'inherit',
                            cursor: 'pointer',
                            padding: '0'
                          }}
                          aria-label={`Remove ${skill}`}
                        >
                          <X size={14} />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                {/* Add Custom Skill Input */}
                <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Type subject or skill and press Add (e.g. Distributed Systems)..."
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill(skillInput);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSkill(skillInput)}
                    className="btn btn-secondary"
                    style={{ whiteSpace: 'nowrap' }}
                  >
                    Add Skill
                  </button>
                </div>

                {/* Popular Skill Suggestions */}
                <div>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', display: 'block', marginBottom: '0.45rem', textTransform: 'uppercase' }}>
                    Quick Add Suggestions:
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {POPULAR_SKILL_SUGGESTIONS.map((sug) => {
                      const isAdded = formData.skills.includes(sug);
                      return (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => isAdded ? handleRemoveSkill(sug) : handleAddSkill(sug)}
                          style={{
                            padding: '0.25rem 0.65rem',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            backgroundColor: isAdded ? 'rgba(99, 102, 241, 0.2)' : 'var(--bg-tertiary)',
                            color: isAdded ? 'var(--accent-primary)' : 'var(--text-secondary)',
                            border: `1px solid ${isAdded ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                            cursor: 'pointer',
                            transition: 'all var(--transition-fast)'
                          }}
                        >
                          {isAdded ? `✓ ${sug}` : `+ ${sug}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Social Profiles Grid */}
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.75rem', marginBottom: '2rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>
                  External Portfolio & Social Links
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                  {/* GitHub */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                      GitHub Profile
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="url"
                        className="input-field"
                        value={formData.github}
                        onChange={(e) => handleInputChange('github', e.target.value)}
                        placeholder="https://github.com/username"
                      />
                      <Github size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    </div>
                  </div>

                  {/* LinkedIn */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                      LinkedIn Profile
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="url"
                        className="input-field"
                        value={formData.linkedin}
                        onChange={(e) => handleInputChange('linkedin', e.target.value)}
                        placeholder="https://linkedin.com/in/username"
                      />
                      <Linkedin size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    </div>
                  </div>

                  {/* Portfolio Website */}
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                      Personal Website / Portfolio
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="url"
                        className="input-field"
                        value={formData.website}
                        onChange={(e) => handleInputChange('website', e.target.value)}
                        placeholder="https://yourportfolio.dev"
                      />
                      <Globe size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
                <button
                  type="button"
                  onClick={handleReset}
                  className="btn btn-secondary"
                  disabled={!hasChanges || isSaving}
                >
                  <RotateCcw size={16} />
                  <span>Discard Changes</span>
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSaving}
                >
                  <Save size={16} />
                  <span>{isSaving ? 'Saving...' : 'Save Skills & Links'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: ACADEMIC ACTIVITY & BADGES */}
          {activeTab === 'activity' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

              {/* Badges Earned */}
              <div className="glass-card" style={{ padding: '1.75rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Award size={20} color="var(--accent-amber)" />
                  <span>Student Badges & Achievements</span>
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                  {/* Early Pioneer */}
                  <div
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'rgba(99, 102, 241, 0.12)',
                      border: '1px solid rgba(99, 102, 241, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem'
                    }}
                  >
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'rgba(99, 102, 241, 0.2)',
                        color: 'var(--accent-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.4rem'
                      }}
                    >
                      🚀
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>Early Pioneer</span>
                        <span className="badge badge-indigo" style={{ fontSize: '0.65rem' }}>Unlocked</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Registered campus platform member</div>
                    </div>
                  </div>

                  {/* Vault Contributor */}
                  <div
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isVaultContributor ? 'rgba(6, 182, 212, 0.12)' : 'var(--bg-tertiary)',
                      border: isVaultContributor ? '1px solid rgba(6, 182, 212, 0.3)' : '1px solid var(--border-subtle)',
                      opacity: isVaultContributor ? 1 : 0.65,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem'
                    }}
                  >
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: isVaultContributor ? 'rgba(6, 182, 212, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        color: 'var(--accent-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.4rem'
                      }}
                    >
                      💡
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>Vault Contributor</span>
                        {isVaultContributor ? (
                          <span className="badge badge-cyan" style={{ fontSize: '0.65rem' }}>Unlocked</span>
                        ) : (
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Locked</span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {isVaultContributor ? `Uploaded ${userResources.length} shared document${userResources.length > 1 ? 's' : ''}` : 'Upload 1 study resource to unlock'}
                      </div>
                    </div>
                  </div>

                  {/* Active Scholar */}
                  <div
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isActiveScholar ? 'rgba(245, 158, 11, 0.12)' : 'var(--bg-tertiary)',
                      border: isActiveScholar ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid var(--border-subtle)',
                      opacity: isActiveScholar ? 1 : 0.65,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem'
                    }}
                  >
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: isActiveScholar ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                        color: 'var(--accent-amber)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.4rem'
                      }}
                    >
                      🔥
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700 }}>Active Scholar</span>
                        {isActiveScholar ? (
                          <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>Unlocked</span>
                        ) : (
                          <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Locked</span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {isActiveScholar ? `Enrolled in ${joinedGroups.length} active study rooms` : 'Join at least 2 study groups to unlock'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Joined Study Groups */}
              <div className="glass-card" style={{ padding: '1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Users size={20} color="var(--accent-primary)" />
                    <span>My Joined Study Groups ({joinedGroups.length})</span>
                  </h3>
                  <Link to="/dashboard" className="btn btn-outline btn-sm">
                    <span>Explore All Groups</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>

                {joinedGroups.length === 0 ? (
                  <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    You have not joined any study groups yet.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                    {joinedGroups.map((group) => (
                      <div
                        key={group.id}
                        style={{
                          padding: '1rem',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: 'var(--bg-tertiary)',
                          border: '1px solid var(--border-subtle)',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '0.75rem'
                        }}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                            <span className="badge badge-indigo" style={{ fontSize: '0.7rem' }}>
                              {group.courseCode}
                            </span>
                            {group.isLive && (
                              <span className="badge badge-emerald" style={{ fontSize: '0.65rem' }}>
                                <span className="live-pulse" /> LIVE NOW
                              </span>
                            )}
                          </div>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                            {group.title}
                          </h4>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                            {group.description}
                          </p>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.5rem' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {group.membersCount} Members
                          </span>
                          <Link to={`/room/${group.id}`} className="btn btn-primary btn-sm" style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem' }}>
                            <span>Enter Room</span>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Uploaded Vault Resources */}
              <div className="glass-card" style={{ padding: '1.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <BookOpen size={20} color="var(--accent-secondary)" />
                    <span>My Uploaded Vault Resources ({userResources.length})</span>
                  </h3>
                  <Link to="/resources" className="btn btn-outline btn-sm">
                    <span>Upload New Resource</span>
                    <ChevronRight size={14} />
                  </Link>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                  {userResources.map((res) => (
                    <div
                      key={res.id}
                      style={{
                        padding: '1rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-tertiary)',
                        border: '1px solid var(--border-subtle)'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                        <span className="badge badge-cyan" style={{ fontSize: '0.7rem' }}>
                          {res.type}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--accent-amber)', fontWeight: 700 }}>
                          ★ {res.rating}
                        </span>
                      </div>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                        {res.title}
                      </h4>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        <span>{res.downloads} Downloads</span>
                        <span>{res.size}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ACCOUNT & SECURITY */}
          {activeTab === 'security' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

              {/* Change Password Form */}
              <form onSubmit={handlePasswordSubmit} className="glass-card" style={{ padding: '2rem' }}>
                <div style={{ marginBottom: '1.5rem' }}>
                  <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.35rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <KeyRound size={20} color="var(--accent-primary)" />
                    <span>Update Account Password</span>
                  </h2>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                    Protect your account with a secure password containing at least 6 characters.
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: '1.5rem' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                      New Password
                    </label>
                    <input
                      type="password"
                      className="input-field"
                      placeholder="••••••••"
                      value={passwordState.newPassword}
                      onChange={(e) => setPasswordState((prev) => ({ ...prev, newPassword: e.target.value }))}
                      required
                      minLength={6}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.45rem' }}>
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      className="input-field"
                      placeholder="••••••••"
                      value={passwordState.confirmPassword}
                      onChange={(e) => setPasswordState((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={passwordLoading || !passwordState.newPassword}
                >
                  <KeyRound size={16} />
                  <span>{passwordLoading ? 'Updating Password...' : 'Save New Password'}</span>
                </button>
              </form>

              {/* Session & Account Status */}
              <div className="glass-card" style={{ padding: '2rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Clock size={18} color="var(--accent-secondary)" />
                  <span>Account Session & Status</span>
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>Registered Email</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user?.email}</span>
                  </div>

                  <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>Auth Provider</span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>Supabase Authentication (Secure JWT)</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--accent-rose)' }}>Sign Out of Session</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Safely clear active session tokens on this computer.</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await signOut();
                      navigate('/');
                    }}
                    className="btn btn-secondary"
                    style={{ color: 'var(--accent-rose)', borderColor: 'rgba(244, 63, 94, 0.3)' }}
                  >
                    <LogOut size={16} />
                    <span>Sign Out Now</span>
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* AVATAR CUSTOMIZER MODAL */}
      {avatarModalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1.5rem'
          }}
          onClick={() => setAvatarModalOpen(false)}
        >
          <div
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '560px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border-glass)',
              boxShadow: 'var(--shadow-lg)',
              padding: '2rem',
              animation: 'fadeIn 0.2s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Choose Your Student Avatar</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Pick from animated styles or paste a custom image URL.
                </p>
              </div>
              <button
                onClick={() => setAvatarModalOpen(false)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Live Preview Display */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '1.5rem',
                backgroundColor: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '1.5rem',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <img
                src={`https://api.dicebear.com/7.x/${selectedAvatarStyle}/svg?seed=${encodeURIComponent(avatarSeed)}&backgroundColor=6366f1,06b6d4,10b981,8b5cf6`}
                alt="Avatar Preview"
                style={{
                  width: '90px',
                  height: '90px',
                  borderRadius: '50%',
                  border: '3px solid var(--accent-primary)',
                  boxShadow: 'var(--shadow-md)',
                  backgroundColor: 'var(--bg-primary)',
                  marginBottom: '0.75rem'
                }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Seed: {avatarSeed}</span>
                <button
                  onClick={() => setAvatarSeed(`student_${Math.floor(Math.random() * 9000 + 1000)}`)}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '0.2rem 0.6rem', fontSize: '0.75rem' }}
                >
                  <Shuffle size={12} />
                  <span>Randomize</span>
                </button>
              </div>
            </div>

            {/* Style Selector Grid */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                Select Artwork Style:
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                {AVATAR_STYLES.map((style) => {
                  const isSelected = selectedAvatarStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedAvatarStyle(style.id)}
                      style={{
                        padding: '0.65rem 0.5rem',
                        borderRadius: 'var(--radius-md)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        backgroundColor: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'var(--bg-tertiary)',
                        color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        border: `1px solid ${isSelected ? 'var(--accent-primary)' : 'var(--border-subtle)'}`,
                        cursor: 'pointer',
                        textAlign: 'center',
                        transition: 'all var(--transition-fast)'
                      }}
                    >
                      {style.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom URL Input Accordion */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.45rem' }}>
                Or Paste Custom Image URL:
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="url"
                  className="input-field"
                  placeholder="https://images.unsplash.com/..."
                  value={customAvatarUrl}
                  onChange={(e) => setCustomAvatarUrl(e.target.value)}
                />
                <button
                  type="button"
                  onClick={handleApplyCustomUrlAvatar}
                  className="btn btn-secondary"
                  disabled={!customAvatarUrl.trim()}
                >
                  Use URL
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setAvatarModalOpen(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleApplyGeneratedAvatar(selectedAvatarStyle, avatarSeed)}
                className="btn btn-primary"
              >
                Apply Selected Avatar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
