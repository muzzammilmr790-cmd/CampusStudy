import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ScheduledSession } from '../../types';
import { useStudy } from '../../context/StudyContext';
import { Calendar, Clock, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { ScheduleSessionModal } from './ScheduleSessionModal';

interface ScheduleWidgetProps {
  sessions: ScheduledSession[];
}

export const ScheduleWidget: React.FC<ScheduleWidgetProps> = ({ sessions }) => {
  const { user, deleteScheduleSession } = useStudy();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="glass-card" style={{ padding: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem',
          flexWrap: 'wrap',
          gap: '0.5rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar size={18} color="var(--accent-secondary)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Upcoming Study Sessions</h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn btn-sm btn-primary"
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.65rem' }}
          >
            <Plus size={14} /> Schedule
          </button>
          <span className="badge badge-indigo">{sessions.length} Scheduled</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {sessions.length === 0 ? (
          <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No upcoming sessions scheduled yet. Click "+ Schedule" to set up a study sprint!
          </div>
        ) : (
          sessions.map((s) => (
            <div
              key={s.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: s.isToday ? 'rgba(99, 102, 241, 0.08)' : 'var(--bg-tertiary)',
                border: s.isToday ? '1px solid rgba(99, 102, 241, 0.3)' : '1px solid var(--border-subtle)',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}
            >
              <div style={{ flex: 1, minWidth: '180px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                  <span className="badge badge-cyan" style={{ fontSize: '0.7rem' }}>
                    {s.courseCode}
                  </span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{s.groupTitle}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    fontSize: '0.8rem',
                    color: 'var(--text-secondary)',
                    flexWrap: 'wrap'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                    <Clock size={13} /> {s.date} • {s.time}
                  </span>
                  <span>Host: {s.hostName}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Link
                  to={`/room/${s.groupId}`}
                  className={`btn btn-sm ${s.isToday ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {s.isToday ? 'Join Now' : 'View Room'} <ArrowRight size={13} />
                </Link>

                {/* Cancel action if creator or host */}
                {(s.creatorId === user.id || s.hostName === user.name) && (
                  <button
                    type="button"
                    onClick={() => deleteScheduleSession(s.id)}
                    className="btn btn-sm btn-secondary"
                    style={{ padding: '0.45rem', color: 'var(--accent-rose)' }}
                    title="Cancel Study Session"
                    aria-label="Cancel session"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <ScheduleSessionModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
};
