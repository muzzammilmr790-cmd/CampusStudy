import React from 'react';
import { RoomParticipant } from '../../types';
import { Mic, MicOff, Video, VideoOff, Crown, Shield } from 'lucide-react';

interface ParticipantListProps {
  participants: RoomParticipant[];
}

export const ParticipantList: React.FC<ParticipantListProps> = ({ participants }) => {
  return (
    <div className="glass-card" style={{ padding: '1.25rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem'
        }}
      >
        <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>
          Peers in Room ({participants.length})
        </h4>
        <span className="badge badge-emerald">
          <span className="live-pulse"></span>
          Active
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {participants.map((p) => (
          <div
            key={p.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.45rem 0.6rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--bg-tertiary)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <img
                src={p.avatar}
                alt={p.name}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  objectFit: 'cover'
                }}
              />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{p.name}</span>
                  {p.role === 'Host' && (
                    <Crown size={12} color="#f59e0b"  />
                  )}
                </div>
                <div style={{ fontSize: '0.7rem', color: p.status === 'Focusing' ? '#34d399' : '#9ca3af' }}>
                  {p.status}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)' }}>
              {p.micActive ? <Mic size={14} color="#10b981" /> : <MicOff size={14} />}
              {p.videoActive ? <Video size={14} color="#10b981" /> : <VideoOff size={14} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
