import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, LayoutDashboard, BookOpen, Home, ArrowLeft, Search } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - 140px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 1.5rem',
        position: 'relative'
      }}
    >
      {/* Background Lighting Glow */}
      <div
        style={{
          position: 'absolute',
          top: '25%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '500px',
          height: '350px',
          background: 'radial-gradient(ellipse at center, rgba(99, 102, 241, 0.15) 0%, rgba(6, 182, 212, 0.05) 60%, transparent 70%)',
          filter: 'blur(50px)',
          zIndex: 0,
          pointerEvents: 'none'
        }}
      />

      <div
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '560px',
          borderRadius: 'var(--radius-xl)',
          padding: '3rem 2.5rem',
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
          border: '1px solid var(--border-glass)',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        {/* Animated Badge / Error Code */}
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(6, 182, 212, 0.2))',
            border: '2px solid rgba(99, 102, 241, 0.35)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--accent-primary)',
            fontSize: '2rem',
            fontWeight: 900,
            marginBottom: '1.5rem',
            boxShadow: '0 8px 24px rgba(99, 102, 241, 0.25)'
          }}
        >
          404
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
          Page Not Found
        </h1>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2rem' }}>
          The study group, resource document, or campus page you are looking for might have moved, expired, or does not exist.
        </p>

        {/* Quick Navigation Action Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <Link
            to="/dashboard"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
          >
            <LayoutDashboard size={18} />
            <span>Return to Student Dashboard</span>
          </Link>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <Link
              to="/"
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
            >
              <Home size={16} />
              <span>Campus Home</span>
            </Link>

            <Link
              to="/resources"
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
            >
              <BookOpen size={16} />
              <span>Resource Vault</span>
            </Link>
          </div>
        </div>

        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Need to find a specific study session? Check your <Link to="/dashboard" style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>Active Groups</Link>.
          </p>
        </div>
      </div>
    </div>
  );
};
