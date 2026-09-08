import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, ShieldCheck, Heart, Github, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border-glass)',
        backgroundColor: 'var(--bg-secondary)',
        padding: '3.5rem 0 2rem 0',
        marginTop: '5rem'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2.5rem',
            marginBottom: '3rem'
          }}
        >
          {/* Brand Info */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                fontWeight: 800,
                fontSize: '1.25rem',
                marginBottom: '1rem'
              }}
            >
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff'
                }}
              >
                <GraduationCap size={20} />
              </div>
              <span className="gradient-text">CampusStudy</span>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              A peer-to-peer university collaboration platform. Empowering students to build study groups, conduct focused virtual sessions, and excel together.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Navigation</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
              <li>
                <Link to="/" style={{ color: 'var(--text-secondary)' }}>Platform Overview</Link>
              </li>
              <li>
                <Link to="/dashboard" style={{ color: 'var(--text-secondary)' }}>Student Dashboard</Link>
              </li>
              <li>
                <Link to="/resources" style={{ color: 'var(--text-secondary)' }}>Academic Resource Vault</Link>
              </li>
            </ul>
          </div>

          {/* Core Subjects */}
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Active Disciplines</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <li>Computer Science & AI</li>
              <li>Calculus & Linear Algebra</li>
              <li>Organic Chemistry & Physics</li>
              <li>Micro & Macro Economics</li>
            </ul>
          </div>

          {/* Academic Integrity */}
          <div>
            <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '1rem' }}>Academic Standards</h4>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
              <ShieldCheck size={20} color="#10b981" style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>CampusStudy strictly follows University Academic Honor Codes and peer collaboration policies.</span>
            </div>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.85rem',
            color: 'var(--text-muted)'
          }}
        >
          <p>© 2026 CampusStudy Platform. Built for University Excellence.</p>
          <p style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            Powered by React & Vite <Sparkles size={14} color="#f59e0b" />
          </p>
        </div>
      </div>
    </footer>
  );
};
