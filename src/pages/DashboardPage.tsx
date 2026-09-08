import React, { useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { GroupCard } from '../components/dashboard/GroupCard';
import { CreateGroupModal } from '../components/dashboard/CreateGroupModal';
import { ScheduleWidget } from '../components/dashboard/ScheduleWidget';
import { useDebounce } from '../hooks/useDebounce';
import { 
  Users, 
  Calendar, 
  BookOpen, 
  Plus, 
  Search, 
  GraduationCap, 
  Layers, 
  CheckCircle2,
  Radio
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user, groups, joinedGroups, resources, schedule } = useStudy();
  const [activeTab, setActiveTab] = useState<'myGroups' | 'exploreAll'>('myGroups');
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 250);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const subjects = [
    'All',
    'Computer Science',
    'Mathematics',
    'Natural Sciences',
    'Business & Economics',
    'Medicine & Health'
  ];

  const displayedGroups = (activeTab === 'myGroups' ? joinedGroups : groups).filter((g) => {
    const matchesSub = selectedSubject === 'All' || g.subject === selectedSubject;
    const cleanSearch = debouncedSearch.trim().toLowerCase();
    if (!cleanSearch) return matchesSub;

    const matchesSearch =
      g.title.toLowerCase().includes(cleanSearch) ||
      g.courseCode.toLowerCase().includes(cleanSearch) ||
      g.tags.some((t) => t.toLowerCase().includes(cleanSearch));
    return matchesSub && matchesSearch;
  });

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      {/* Student Welcome Banner */}
      <div
        className="glass-panel"
        style={{
          borderRadius: 'var(--radius-xl)',
          padding: '2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.5rem',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <img
            src={user.avatar}
            alt={user.name}
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              objectFit: 'cover',
              border: '3px solid var(--accent-primary)',
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)'
            }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>Welcome back, {user.name}!</h1>
              <span className="badge badge-indigo">{user.year}</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
              {user.major} • {user.university}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="btn btn-primary btn-lg"
        >
          <Plus size={18} /> Create Study Group
        </button>
      </div>

      {/* 4 Academic Overview Metrics */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1.25rem'
        }}
      >
        {/* Metric 1 */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Enrolled Groups</span>
            <div style={{ padding: '8px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
              <Users size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800 }}>{joinedGroups.length} Active</div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Across {new Set(joinedGroups.map(g => g.subject)).size} subject disciplines</p>
        </div>

        {/* Metric 2 */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Upcoming Sessions</span>
            <div style={{ padding: '8px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee' }}>
              <Calendar size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800 }}>{schedule.filter(s => s.isToday).length} Today</div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>{schedule.length} total sessions this week</p>
        </div>

        {/* Metric 3 */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Vault Resources</span>
            <div style={{ padding: '8px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>
              <BookOpen size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800 }}>{resources.length} Docs</div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Lecture slides, cheat sheets & exams</p>
        </div>

        {/* Metric 4 */}
        <div className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Live Study Rooms</span>
            <div style={{ padding: '8px', borderRadius: 'var(--radius-sm)', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
              <Radio size={20} />
            </div>
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800 }}>{groups.filter(g => g.isLive).length} Online</div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>Instant peer collaboration ready</p>
        </div>
      </div>

      {/* Main Dashboard Workspace & Schedule Split */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '2rem' }} className="dashboard-grid">
        {/* Left Column: Groups Workspace */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Tabs & Search Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem'
            }}
          >
            {/* View Tabs */}
            <div
              style={{
                display: 'flex',
                gap: '0.4rem',
                padding: '0.3rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-tertiary)'
              }}
            >
              <button
                onClick={() => setActiveTab('myGroups')}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: activeTab === 'myGroups' ? '#ffffff' : 'var(--text-secondary)',
                  backgroundColor: activeTab === 'myGroups' ? 'var(--accent-primary)' : 'transparent',
                  transition: 'all var(--transition-fast)'
                }}
              >
                My Groups ({joinedGroups.length})
              </button>
              <button
                onClick={() => setActiveTab('exploreAll')}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: activeTab === 'exploreAll' ? '#ffffff' : 'var(--text-secondary)',
                  backgroundColor: activeTab === 'exploreAll' ? 'var(--accent-primary)' : 'transparent',
                  transition: 'all var(--transition-fast)'
                }}
              >
                All Campus Groups ({groups.length})
              </button>
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative', minWidth: '240px' }}>
              <Search
                size={16}
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
              <input
                type="text"
                placeholder="Filter groups..."
                className="input-control"
                style={{ paddingLeft: '2.4rem', fontSize: '0.85rem' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Subject Pills */}
          <div style={{ display: 'flex', gap: '0.4rem', overflowX: 'auto', paddingBottom: '0.4rem' }}>
            {subjects.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`btn btn-sm ${selectedSubject === sub ? 'btn-primary' : 'btn-secondary'}`}
                style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}
              >
                {sub}
              </button>
            ))}
          </div>

          {/* Groups List */}
          {displayedGroups.length === 0 ? (
            <div
              className="glass-card"
              style={{
                padding: '3rem 1.5rem',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}
            >
              <Layers size={40} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.5rem' }}>No Study Groups Found</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '400px', marginBottom: '1.25rem' }}>
                {activeTab === 'myGroups'
                  ? "You haven't joined any groups in this filter yet. Switch to 'All Campus Groups' to explore and enroll!"
                  : "No groups match your current filter search. Try another subject or create a new group."}
              </p>
              {activeTab === 'myGroups' && (
                <button onClick={() => setActiveTab('exploreAll')} className="btn btn-secondary btn-sm">
                  Explore All Groups
                </button>
              )}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '1.25rem'
              }}
            >
              {displayedGroups.map((group) => (
                <GroupCard key={group.id} group={group} />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Schedule & Quick Tools */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <ScheduleWidget sessions={schedule} />

          {/* Academic Honor Quick Tip */}
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              💡 Collaboration Pro-Tip
            </h4>
            <p style={{ fontSize: '0.85rem', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
              Use the built-in <strong>Pomodoro Timer</strong> in your study room to synchronize 25-minute sprints without distractions.
            </p>
          </div>
        </div>
      </div>

      {/* Create Group Modal */}
      <CreateGroupModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />

      <style>{`
        @media (max-width: 900px) {
          .dashboard-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};
