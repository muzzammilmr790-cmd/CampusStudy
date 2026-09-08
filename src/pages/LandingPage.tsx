import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStudy } from '../context/StudyContext';
import { GroupCard } from '../components/dashboard/GroupCard';
import { useDebounce } from '../hooks/useDebounce';
import { 
  GraduationCap, 
  ArrowRight, 
  Users, 
  Clock, 
  BookOpen, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  Radio, 
  Compass, 
  Search,
  School,
  Layers,
  ShieldCheck
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { groups, resources } = useStudy();
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const debouncedSearch = useDebounce(searchQuery, 250);

  const subjects = [
    'All',
    'Computer Science',
    'Mathematics',
    'Natural Sciences',
    'Business & Economics',
    'Medicine & Health'
  ];

  const filteredGroups = groups.filter((g) => {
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5rem', paddingBottom: '3rem' }}>
      {/* Hero Section */}
      <section
        style={{
          position: 'relative',
          padding: '4rem 0 3rem 0',
          textAlign: 'center',
          overflow: 'hidden'
        }}
      >
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          {/* Status Badge */}
          <div
            className="badge badge-indigo"
            style={{
              padding: '0.45rem 1rem',
              fontSize: '0.85rem',
              marginBottom: '1.5rem',
              borderRadius: 'var(--radius-full)'
            }}
          >
            <Sparkles size={14} color="#818cf8" />
            <span>The Academic Study Platform for University Students</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.5rem, 5vw, 4.2rem)',
              fontWeight: 800,
              maxWidth: '900px',
              margin: '0 auto 1.5rem auto',
              letterSpacing: '-0.03em',
              lineHeight: 1.15
            }}
          >
            Master Your Courses Together in <span className="gradient-text">Live Virtual Study Rooms</span>
          </h1>

          <p
            style={{
              fontSize: 'clamp(1.05rem, 2vw, 1.25rem)',
              color: 'var(--text-secondary)',
              maxWidth: '720px',
              margin: '0 auto 2.5rem auto',
              lineHeight: 1.6
            }}
          >
            Join collaborative study groups, run synchronized Pomodoro sessions, share lecture notes, and conquer exams with your university peers.
          </p>

          {/* Action CTAs */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '3.5rem'
            }}
          >
            <Link to="/dashboard" className="btn btn-primary btn-lg">
              Launch Student Dashboard <ArrowRight size={18} />
            </Link>
            <Link to="/resources" className="btn btn-secondary btn-lg">
              <BookOpen size={18} /> Browse Resource Vault
            </Link>
          </div>

          {/* Live Platform Stats Grid */}
          <div
            className="glass-panel"
            style={{
              maxWidth: '950px',
              margin: '0 auto',
              borderRadius: 'var(--radius-xl)',
              padding: '1.75rem 2rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1.5rem',
              textAlign: 'center'
            }}
          >
            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-primary)', lineHeight: 1.2 }}>
                12,500+
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Active University Students
              </div>
            </div>

            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-secondary)', lineHeight: 1.2 }}>
                450+
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Active Study Groups
              </div>
            </div>

            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-emerald)', lineHeight: 1.2 }}>
                98.4%
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Exam Preparedness Rating
              </div>
            </div>

            <div>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-amber)', lineHeight: 1.2 }}>
                3,200+
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                Shared Academic Guides
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Platform Pillars */}
      <section className="container">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span className="badge badge-cyan" style={{ marginBottom: '0.75rem' }}>
            Built for Academic Success
          </span>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 800 }}>Everything You Need to Ace Your Term</h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '2rem'
          }}
        >
          {/* Pillar 1 */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(99, 102, 241, 0.15)',
                color: '#818cf8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}
            >
              <Clock size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Virtual Live Study Rooms
            </h3>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              Step into focused rooms equipped with synchronized Pomodoro timers (25m sprints / 5m breaks), real-time group chat, and shared Markdown agenda pads.
            </p>
          </div>

          {/* Pillar 2 */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(6, 182, 212, 0.15)',
                color: '#22d3ee',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}
            >
              <Users size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Campus Course Study Groups
            </h3>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              Join course-specific groups for CS, Math, Natural Sciences, and Economics. Collaborate on problem sets, project milestones, and midterm prep.
            </p>
          </div>

          {/* Pillar 3 */}
          <div className="glass-card" style={{ padding: '2rem' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(16, 185, 129, 0.15)',
                color: '#34d399',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1.25rem'
              }}
            >
              <BookOpen size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>
              Academic Resource Vault
            </h3>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              Access student-curated lecture slides, formula cheat sheets, past exam solution keys, and comprehensive synthesis summaries in one central hub.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Quick Discovery Grid */}
      <section className="container">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '2rem'
          }}
        >
          <div>
            <span className="badge badge-emerald" style={{ marginBottom: '0.5rem' }}>
              <Radio size={12} className="live-pulse" /> Active Sessions
            </span>
            <h2 style={{ fontSize: '2rem', fontWeight: 800 }}>Explore Available Study Groups</h2>
          </div>

          {/* Search Box */}
          <div style={{ width: '100%', maxWidth: '320px', position: 'relative' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              placeholder="Search by course (e.g. CS-189, MATH-54)..."
              className="input-control"
              style={{ paddingLeft: '2.4rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
            overflowX: 'auto',
            paddingBottom: '1rem',
            marginBottom: '1.5rem'
          }}
        >
          {subjects.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubject(sub)}
              className={`btn btn-sm ${selectedSubject === sub ? 'btn-primary' : 'btn-secondary'}`}
              style={{ whiteSpace: 'nowrap' }}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Groups Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem'
          }}
        >
          {filteredGroups.map((group) => (
            <GroupCard key={group.id} group={group} />
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
          <Link to="/dashboard" className="btn btn-outline btn-lg">
            View All Groups on Dashboard <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
};
