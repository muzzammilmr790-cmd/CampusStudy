import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { SubjectCategory } from '../../types';
import { useStudy } from '../../context/StudyContext';
import { BookOpen, Tag, Users, Clock, AlignLeft } from 'lucide-react';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ isOpen, onClose }) => {
  const { user, createGroup } = useStudy();

  const [courseCode, setCourseCode] = useState('');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectCategory>('Computer Science');
  const [description, setDescription] = useState('');
  const [schedule, setSchedule] = useState('');
  const [maxMembers, setMaxMembers] = useState(12);
  const [tagsInput, setTagsInput] = useState('');
  const [level, setLevel] = useState<'Undergraduate' | 'Graduate' | 'All Levels'>('Undergraduate');

  const gradients = [
    'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)',
    'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    'linear-gradient(135deg, #d97706 0%, #f59e0b 100%)',
    'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)'
  ];
  const [selectedGradient, setSelectedGradient] = useState(gradients[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseCode.trim() || !title.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    createGroup({
      title: title.trim(),
      courseCode: courseCode.trim().toUpperCase(),
      subject,
      description: description.trim() || 'Collaborative study group for course materials, discussion, and exam preparation.',
      hostId: user.id,
      hostName: user.name,
      hostAvatar: user.avatar,
      maxMembers: Number(maxMembers) || 12,
      isLive: true,
      meetingSchedule: schedule.trim() || 'Flexible / Weekly',
      tags: tags.length > 0 ? tags : [subject, courseCode],
      level,
      coverGradient: selectedGradient
    });

    onClose();
    // Reset form
    setCourseCode('');
    setTitle('');
    setDescription('');
    setSchedule('');
    setTagsInput('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Study Group" maxWidth="600px">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Course Code *
            </label>
            <input
              type="text"
              placeholder="e.g. CS-280"
              className="input-control"
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              required
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Group Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Computer Graphics & Ray Tracing"
              className="input-control"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Subject Discipline
            </label>
            <select
              className="input-control"
              value={subject}
              onChange={(e) => setSubject(e.target.value as SubjectCategory)}
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Natural Sciences">Natural Sciences</option>
              <option value="Engineering">Engineering</option>
              <option value="Business & Economics">Business & Economics</option>
              <option value="Medicine & Health">Medicine & Health</option>
              <option value="Humanities">Humanities</option>
            </select>
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Academic Level
            </label>
            <select
              className="input-control"
              value={level}
              onChange={(e) => setLevel(e.target.value as any)}
            >
              <option value="Undergraduate">Undergraduate</option>
              <option value="Graduate">Graduate</option>
              <option value="All Levels">All Levels</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
            Description & Objectives
          </label>
          <textarea
            rows={3}
            placeholder="Describe what your study group focuses on, midterm dates, problem sets..."
            className="input-control"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Meeting Schedule
            </label>
            <input
              type="text"
              placeholder="e.g. Mon, Wed • 5:00 PM EST"
              className="input-control"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Max Members
            </label>
            <input
              type="number"
              min={2}
              max={30}
              className="input-control"
              value={maxMembers}
              onChange={(e) => setMaxMembers(Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
            Tags (comma-separated)
          </label>
          <input
            type="text"
            placeholder="OpenGL, Shaders, RayTracing, Midterm Prep"
            className="input-control"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
          />
        </div>

        {/* Color Theme Selector */}
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem' }}>
            Card Banner Color Theme
          </label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {gradients.map((grad, i) => (
              <div
                key={i}
                onClick={() => setSelectedGradient(grad)}
                style={{
                  flex: 1,
                  height: '28px',
                  borderRadius: 'var(--radius-sm)',
                  background: grad,
                  cursor: 'pointer',
                  border: selectedGradient === grad ? '2px solid #ffffff' : '2px solid transparent',
                  boxShadow: selectedGradient === grad ? '0 0 10px rgba(255, 255, 255, 0.4)' : 'none'
                }}
              />
            ))}
          </div>
        </div>

        {/* Form Action Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Create Study Group
          </button>
        </div>
      </form>
    </Modal>
  );
};
