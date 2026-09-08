import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStudy } from '../context/StudyContext';
import { useToast } from '../context/ToastContext';
import { SupabaseService } from '../services/supabaseService';
import { RoomParticipant } from '../types';
import { PomodoroTimer } from '../components/room/PomodoroTimer';
import { RoomChat } from '../components/room/RoomChat';
import { CollaborativeNotes } from '../components/room/CollaborativeNotes';
import { RoomResources } from '../components/room/RoomResources';
import { ParticipantList } from '../components/room/ParticipantList';
import { INITIAL_ROOM_PARTICIPANTS } from '../services/mockData';
import { 
  ArrowLeft, 
  Clock, 
  Users, 
  Share2, 
  Radio, 
  Check, 
  MessageSquare, 
  FileText, 
  Layers, 
  Sparkles,
  BookOpen
} from 'lucide-react';

export const RoomDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { groups, isLoading } = useStudy();
  const { showToast } = useToast();

  const group = groups.find((g) => g.id === id) || (groups.length > 0 ? groups[0] : undefined);
  const initialRoster = (id && INITIAL_ROOM_PARTICIPANTS[id]) || INITIAL_ROOM_PARTICIPANTS['grp_cs189'] || [];
  const [participants, setParticipants] = useState<RoomParticipant[]>(initialRoster);

  useEffect(() => {
    if (!id || !user) return;
    const unsubscribe = SupabaseService.subscribeToRoomPresence(id, user, (syncedList) => {
      if (syncedList && syncedList.length > 0) {
        setParticipants(syncedList);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [id, user]);

  const [activeTab, setActiveTab] = useState<'workspace' | 'notes' | 'resources'>('workspace');

  const copyRoomLink = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Link Copied!', 'Room invite URL copied to clipboard', 'success');
  };

  if (isLoading && !group) {
    return (
      <div
        className="container"
        style={{
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1rem',
          padding: '3rem 1.5rem'
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: 'var(--radius-lg)',
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 8px 30px rgba(99, 102, 241, 0.4)',
            animation: 'pulse 1.8s infinite ease-in-out'
          }}
        >
          <Layers size={28} />
        </div>
        <p style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>
          Loading Study Room...
        </p>
      </div>
    );
  }

  if (!group) {
    return (
      <div
        className="container"
        style={{
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '1.5rem',
          padding: '3rem 1.5rem'
        }}
      >
        <div
          className="glass-card"
          style={{
            maxWidth: '500px',
            padding: '2.5rem',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '1rem'
          }}
        >
          <Layers size={48} color="var(--text-muted)" />
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>Study Room Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5 }}>
            The requested study group does not exist or has been removed. Explore available campus groups from your dashboard.
          </p>
          <Link to="/dashboard" className="btn btn-primary">
            <ArrowLeft size={16} /> Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Navigation Breadcrumb & Room Header */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <Link
          to="/dashboard"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            width: 'fit-content'
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Room Banner Panel */}
        <div
          className="glass-panel"
          style={{
            borderRadius: 'var(--radius-xl)',
            padding: '1.75rem 2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem'
          }}
        >
          <div style={{ flex: 1, minWidth: '280px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.5rem' }}>
              <span className="badge badge-cyan">{group.courseCode}</span>
              <span className="badge badge-emerald">
                <span className="live-pulse"></span>
                Active Room Session
              </span>
              <span className="badge badge-indigo">{group.subject}</span>
            </div>

            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginBottom: '0.4rem' }}>
              {group.title}
            </h1>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: '650px', margin: 0 }}>
              {group.description}
            </p>
          </div>

          {/* Action Tools */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button onClick={copyRoomLink} className="btn btn-secondary">
              <Share2 size={16} /> Copy Invite Link
            </button>
            <Link to="/dashboard" className="btn btn-outline" style={{ color: 'var(--accent-rose)', borderColor: 'rgba(244, 63, 94, 0.4)' }}>
              Leave Room
            </Link>
          </div>
        </div>
      </div>

      {/* Main Workspace Navigation Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: '0.5rem'
        }}
      >
        <button
          onClick={() => setActiveTab('workspace')}
          className={`btn btn-sm ${activeTab === 'workspace' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <Clock size={16} /> Focus Workspace & Chat
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`btn btn-sm ${activeTab === 'notes' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <FileText size={16} /> Shared Notes & Agenda
        </button>
        <button
          onClick={() => setActiveTab('resources')}
          className={`btn btn-sm ${activeTab === 'resources' ? 'btn-primary' : 'btn-secondary'}`}
        >
          <BookOpen size={16} /> Room Documents ({group.courseCode})
        </button>
      </div>

      {/* Tab 1: Interactive Focus Workspace (Pomodoro + Live Chat + Participants) */}
      {activeTab === 'workspace' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr 1fr', gap: '1.5rem' }} className="room-workspace-grid">
          {/* Column 1: Pomodoro Focus Timer */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <PomodoroTimer />
          </div>

          {/* Column 2: Live Room Chat */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <RoomChat roomId={group.id} />
          </div>

          {/* Column 3: Peer Roster & Quick Note Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <ParticipantList participants={participants} />
            <div className="glass-card" style={{ padding: '1.25rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                📝 Room Notes Summary
              </h4>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '0.75rem' }}>
                Collaborative notes are auto-syncing. Switch to "Shared Notes" tab for full markdown editor.
              </p>
              <button onClick={() => setActiveTab('notes')} className="btn btn-sm btn-outline" style={{ width: '100%' }}>
                Open Notes Pad
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Shared Collaborative Notes */}
      {activeTab === 'notes' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2.5fr 1fr', gap: '1.5rem' }} className="room-notes-grid">
          <CollaborativeNotes roomId={group.id} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <ParticipantList participants={participants} />
            <PomodoroTimer />
          </div>
        </div>
      )}

      {/* Tab 3: Room Resources */}
      {activeTab === 'resources' && (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }} className="room-resources-grid">
          <RoomResources courseCode={group.courseCode} />
          <ParticipantList participants={participants} />
        </div>
      )}

      <style>{`
        @media (max-width: 1024px) {
          .room-workspace-grid {
            grid-template-columns: 1fr !important;
          }
          .room-notes-grid, .room-resources-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
