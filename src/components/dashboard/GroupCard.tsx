import React from 'react';
import { Link } from 'react-router-dom';
import { StudyGroup } from '../../types';
import { useStudy } from '../../context/StudyContext';
import { Users, Clock, ArrowRight, UserPlus, Check, Radio } from 'lucide-react';

interface GroupCardProps {
  group: StudyGroup;
}

export const GroupCard: React.FC<GroupCardProps> = ({ group }) => {
  const { toggleJoinGroup } = useStudy();

  const getSubjectBadgeClass = (subject: string) => {
    switch (subject) {
      case 'Computer Science':
        return 'badge-indigo';
      case 'Mathematics':
        return 'badge-cyan';
      case 'Natural Sciences':
        return 'badge-amber';
      case 'Business & Economics':
        return 'badge-emerald';
      case 'Medicine & Health':
        return 'badge-rose';
      default:
        return 'badge-indigo';
    }
  };

  return (
    <div
      className="glass-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative'
      }}
    >
      {/* Card Header Gradient Banner */}
      <div
        style={{
          height: '8px',
          background: group.coverGradient || 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))'
        }}
      />

      <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {/* Top Meta Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.75rem'
          }}
        >
          <span className={`badge ${getSubjectBadgeClass(group.subject)}`}>
            {group.courseCode}
          </span>
          {group.isLive && (
            <span className="badge badge-emerald">
              <span className="live-pulse"></span>
              Live Room
            </span>
          )}
        </div>

        {/* Title */}
        <h4
          style={{
            fontSize: '1.05rem',
            fontWeight: 700,
            marginBottom: '0.5rem',
            lineHeight: 1.3
          }}
        >
          {group.title}
        </h4>

        {/* Description */}
        <p
          style={{
            fontSize: '0.85rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
            marginBottom: '1rem',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            flex: 1
          }}
        >
          {group.description}
        </p>

        {/* Tags */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.35rem',
            marginBottom: '1rem'
          }}
        >
          {group.tags.slice(0, 3).map((tag, i) => (
            <span
              key={i}
              style={{
                fontSize: '0.75rem',
                padding: '0.15rem 0.5rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-muted)'
              }}
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Schedule & Members Info */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-subtle)',
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            marginBottom: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Clock size={14} color="var(--accent-secondary)" />
            <span>{group.meetingSchedule}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Users size={14} />
            <span>{group.membersCount}/{group.maxMembers}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => toggleJoinGroup(group.id)}
            className={`btn btn-sm ${group.isJoined ? 'btn-secondary' : 'btn-outline'}`}
            style={{ flex: 1 }}
          >
            {group.isJoined ? (
              <>
                <Check size={14} color="#10b981" /> Joined
              </>
            ) : (
              <>
                <UserPlus size={14} /> Join
              </>
            )}
          </button>

          <Link
            to={`/room/${group.id}`}
            className="btn btn-sm btn-primary"
            style={{ flex: 1.2 }}
          >
            Enter Room <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};
