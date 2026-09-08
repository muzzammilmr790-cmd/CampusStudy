import React from 'react';
import { GraduationCap } from 'lucide-react';

interface LoadingFallbackProps {
  message?: string;
  subMessage?: string;
}

export const LoadingFallback: React.FC<LoadingFallbackProps> = ({
  message = 'Loading CampusStudy...',
  subMessage = 'Preparing your academic workspace'
}) => {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.25rem',
        padding: '2rem',
        animation: 'fadeIn 0.2s ease-out'
      }}
      role="status"
      aria-live="polite"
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
        <GraduationCap size={30} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
          {message}
        </p>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          {subMessage}
        </p>
      </div>
    </div>
  );
};
