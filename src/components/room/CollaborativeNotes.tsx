import React, { useState, useEffect, useRef } from 'react';
import { SupabaseService } from '../../services/supabaseService';
import { useStudy } from '../../context/StudyContext';
import { useToast } from '../../context/ToastContext';
import { Save, Download, FileText, Check, List, Heading, Code, Edit3 } from 'lucide-react';

interface CollaborativeNotesProps {
  roomId: string;
}

export const CollaborativeNotes: React.FC<CollaborativeNotesProps> = ({ roomId }) => {
  const { user } = useStudy();
  const { showToast } = useToast();
  const [content, setContent] = useState('');
  const [noteTitle, setNoteTitle] = useState('Shared Room Notes');
  const [lastSaved, setLastSaved] = useState('All changes synchronized');
  const [isSaving, setIsSaving] = useState(false);
  const isLocalEditRef = useRef(false);

  useEffect(() => {
    let isMounted = true;

    // Fetch initial notes from Supabase
    SupabaseService.fetchNotes(roomId).then((note) => {
      if (isMounted && note) {
        setContent(note.content);
        setNoteTitle(note.title || 'Shared Room Notes');
        setLastSaved(`Last updated: ${note.lastUpdated}`);
      }
    });

    // Subscribe to Realtime collaborative note updates
    const unsubscribe = SupabaseService.subscribeToRoomNotes(roomId, (updatedNote) => {
      if (updatedNote && !isLocalEditRef.current) {
        setContent(updatedNote.content);
        setNoteTitle(updatedNote.title || 'Shared Room Notes');
        setLastSaved(`Live sync by ${updatedNote.updatedBy} at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [roomId]);

  const handleSave = async () => {
    setIsSaving(true);
    isLocalEditRef.current = false;
    try {
      await SupabaseService.saveNotes(roomId, content, noteTitle.trim() || 'Shared Room Notes', user.name);
      setIsSaving(false);
      setLastSaved(`Saved at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
      showToast('Notes Saved', 'Collaborative notes saved to database', 'success');
    } catch (err) {
      setIsSaving(false);
      console.error('Failed to save notes:', err);
      showToast('Error', 'Failed to save notes', 'error');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([`# ${noteTitle}\n\n${content}`], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const sanitizedTitle = (noteTitle || 'Room_Notes').replace(/[^a-zA-Z0-9_-]/g, '_');
    a.download = `CampusStudy_${sanitizedTitle}_${roomId}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Notes Exported', 'Downloaded as Markdown file', 'success');
  };

  const insertFormatting = (prefix: string, suffix = '') => {
    isLocalEditRef.current = true;
    setContent((prev) => `${prev}\n${prefix} ${suffix}`);
    setLastSaved('Unsaved changes...');
  };

  return (
    <div
      className="glass-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '520px',
        overflow: 'hidden'
      }}
    >
      {/* Notes Header & Toolbar */}
      <div
        style={{
          padding: '0.85rem 1.25rem',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flex: 1, minWidth: '220px' }}>
          <FileText size={18} color="var(--accent-secondary)" />
          <div style={{ position: 'relative', flex: 1, maxWidth: '320px' }}>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => {
                isLocalEditRef.current = true;
                setNoteTitle(e.target.value);
                setLastSaved('Unsaved changes...');
              }}
              placeholder="Note Title (e.g. Study Agenda)"
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.25rem 0.5rem',
                fontSize: '0.92rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                outline: 'none'
              }}
            />
          </div>
        </div>

        {/* Toolbar shortcuts & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <button
            onClick={() => insertFormatting('###')}
            className="btn btn-sm btn-secondary"
            title="Add Heading"
          >
            <Heading size={14} />
          </button>
          <button
            onClick={() => insertFormatting('- [ ]')}
            className="btn btn-sm btn-secondary"
            title="Add Checklist item"
          >
            <List size={14} />
          </button>
          <button
            onClick={() => insertFormatting('```\n// code here\n```')}
            className="btn btn-sm btn-secondary"
            title="Add Code Block"
          >
            <Code size={14} />
          </button>

          <button onClick={handleDownload} className="btn btn-sm btn-secondary" title="Export Markdown">
            <Download size={14} /> Export
          </button>

          <button onClick={handleSave} className="btn btn-sm btn-primary">
            {isSaving ? <Check size={14} /> : <Save size={14} />} Save
          </button>
        </div>
      </div>

      {/* Editable Textarea */}
      <div style={{ flex: 1, padding: '1rem', display: 'flex', flexDirection: 'column' }}>
        <textarea
          value={content}
          onChange={(e) => {
            isLocalEditRef.current = true;
            setContent(e.target.value);
            setLastSaved('Unsaved changes...');
          }}
          placeholder="Take collective study notes, write math formulas, assign problem sets..."
          style={{
            flex: 1,
            width: '100%',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.92rem',
            lineHeight: 1.6,
            fontFamily: 'JetBrains Mono, monospace',
            resize: 'none'
          }}
        />
      </div>

      {/* Notes Footer Status */}
      <div
        style={{
          padding: '0.5rem 1.25rem',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.75rem',
          color: 'var(--text-muted)'
        }}
      >
        <span>Realtime Sync & Markdown</span>
        <span>{lastSaved}</span>
      </div>
    </div>
  );
};
