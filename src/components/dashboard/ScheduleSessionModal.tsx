import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { useStudy } from '../../context/StudyContext';
import { Calendar, Clock, BookOpen, Users, Check } from 'lucide-react';

interface ScheduleSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ScheduleSessionModal: React.FC<ScheduleSessionModalProps> = ({ isOpen, onClose }) => {
  const { user, groups, joinedGroups, createScheduleSession } = useStudy();

  const selectableGroups = joinedGroups.length > 0 ? joinedGroups : groups;

  const [selectedGroupId, setSelectedGroupId] = useState<string>(selectableGroups[0]?.id || '');
  const [sessionTitle, setSessionTitle] = useState('');
  const [timeRange, setTimeRange] = useState('4:00 PM - 5:30 PM');
  const [dateText, setDateText] = useState('Today');
  const [dayText, setDayText] = useState('Today');
  const [isToday, setIsToday] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync selected group if changed
  React.useEffect(() => {
    if (!selectedGroupId && selectableGroups.length > 0) {
      setSelectedGroupId(selectableGroups[0].id);
    }
  }, [selectedGroupId, selectableGroups]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionTitle.trim() || !selectedGroupId) return;

    const chosenGroup = groups.find((g) => g.id === selectedGroupId) || selectableGroups[0];
    if (!chosenGroup) return;

    setIsSubmitting(true);
    try {
      await createScheduleSession({
        groupId: chosenGroup.id,
        groupTitle: `${chosenGroup.courseCode}: ${sessionTitle.trim()}`,
        courseCode: chosenGroup.courseCode,
        time: timeRange.trim(),
        date: dateText.trim(),
        day: dayText.trim(),
        hostName: user.name,
        attendeesCount: 1,
        isToday: isToday,
        creatorId: user.id
      });

      onClose();
      setSessionTitle('');
      setTimeRange('4:00 PM - 5:30 PM');
      setDateText('Today');
      setDayText('Today');
      setIsToday(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Schedule a Study Session" maxWidth="540px">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
            Study Group *
          </label>
          <select
            className="input-control"
            value={selectedGroupId}
            onChange={(e) => setSelectedGroupId(e.target.value)}
            required
          >
            {selectableGroups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.courseCode}: {g.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
            Session Topic / Agenda *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Midterm 1 Deep Dive & Problem Set Review"
            className="input-control"
            value={sessionTitle}
            onChange={(e) => setSessionTitle(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Date Label (e.g. Today, Tomorrow)
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Today, Tomorrow, Sep 12"
              className="input-control"
              value={dateText}
              onChange={(e) => {
                setDateText(e.target.value);
                if (e.target.value.toLowerCase() === 'today') {
                  setIsToday(true);
                  setDayText('Today');
                } else {
                  setIsToday(false);
                }
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Day of the Week
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Wednesday, Thursday"
              className="input-control"
              value={dayText}
              onChange={(e) => setDayText(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
            Time Range *
          </label>
          <input
            type="text"
            required
            placeholder="e.g. 5:00 PM - 6:30 PM EST"
            className="input-control"
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <input
            type="checkbox"
            id="is-today-check"
            checked={isToday}
            onChange={(e) => setIsToday(e.target.checked)}
            style={{ width: '16px', height: '16px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
          />
          <label htmlFor="is-today-check" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            Mark as occurring today (highlights session on dashboard)
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button type="button" onClick={onClose} className="btn btn-secondary" disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Scheduling...' : 'Publish Session'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
