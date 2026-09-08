import React, { useState } from 'react';
import { ResourceItem } from '../../types';
import { useStudy } from '../../context/StudyContext';
import { useToast } from '../../context/ToastContext';
import { FileText, Download, Plus, Eye, Check } from 'lucide-react';
import { Modal } from '../common/Modal';

interface RoomResourcesProps {
  courseCode: string;
}

export const RoomResources: React.FC<RoomResourcesProps> = ({ courseCode }) => {
  const { resources, addResource, downloadResource, user, groups } = useStudy();
  const { showToast } = useToast();

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<ResourceItem | null>(null);

  // Form State
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<any>('Cheatsheet');
  const [docDesc, setDocDesc] = useState('');

  const currentGroup = groups.find((g) => g.courseCode.toLowerCase() === courseCode.toLowerCase());

  const roomRes = resources.filter(
    (r) => r.courseCode.toLowerCase() === courseCode.toLowerCase()
  );

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;

    addResource({
      title: docTitle.trim(),
      courseCode,
      subject: currentGroup?.subject || 'Computer Science',
      type: docType,
      size: '2.8 MB',
      author: user.name,
      description: docDesc.trim() || 'Shared room reference material.',
      tags: [courseCode, docType]
    });

    setIsUploadOpen(false);
    setDocTitle('');
    setDocDesc('');
  };

  return (
    <div className="glass-card" style={{ padding: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1.25rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={18} color="var(--accent-secondary)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Room Document Vault</h3>
        </div>
        <button
          onClick={() => setIsUploadOpen(true)}
          className="btn btn-sm btn-primary"
        >
          <Plus size={14} /> Upload Material
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {roomRes.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center', padding: '1.5rem 0' }}>
            No specific documents uploaded for {courseCode} yet. Click "Upload Material" to share slides or notes!
          </p>
        ) : (
          roomRes.map((item) => (
            <div
              key={item.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)',
                flexWrap: 'wrap',
                gap: '0.75rem'
              }}
            >
              <div style={{ flex: 1, minWidth: '220px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                  <span className="badge badge-indigo" style={{ fontSize: '0.7rem' }}>
                    {item.type}
                  </span>
                  <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.title}</span>
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  By {item.author} • {item.size} • {item.downloads} downloads
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  onClick={() => setPreviewItem(item)}
                  className="btn btn-sm btn-secondary"
                  title="Preview"
                >
                  <Eye size={14} /> Preview
                </button>
                <button
                  onClick={() => downloadResource(item.id)}
                  className="btn btn-sm btn-primary"
                  title="Download File"
                >
                  <Download size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Upload Modal */}
      <Modal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} title={`Upload Material to ${courseCode}`}>
        <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Document Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Midterm 2 Solution Guide & Proofs"
              className="input-control"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Resource Type
            </label>
            <select
              className="input-control"
              value={docType}
              onChange={(e) => setDocType(e.target.value)}
            >
              <option value="Cheatsheet">Cheatsheet</option>
              <option value="Lecture Slides">Lecture Slides</option>
              <option value="Summary Notes">Summary Notes</option>
              <option value="Past Exam">Past Exam</option>
              <option value="PDF">PDF</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Brief description of the material..."
              className="input-control"
              value={docDesc}
              onChange={(e) => setDocDesc(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setIsUploadOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Upload to Room
            </button>
          </div>
        </form>
      </Modal>

      {/* Document Preview Modal */}
      {previewItem && (
        <Modal isOpen={!!previewItem} onClose={() => setPreviewItem(null)} title={`Preview: ${previewItem.title}`}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <span className="badge badge-cyan">{previewItem.courseCode}</span>
                <span className="badge badge-indigo">{previewItem.type}</span>
              </div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                {previewItem.description}
              </p>
            </div>

            <div
              style={{
                height: '180px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: 'rgba(0, 0, 0, 0.2)',
                borderRadius: 'var(--radius-md)',
                border: '1px dashed var(--border-subtle)',
                color: 'var(--text-muted)'
              }}
            >
              <FileText size={36} color="var(--accent-primary)" style={{ marginBottom: '0.5rem' }} />
              <span style={{ fontSize: '0.85rem' }}>Full Document Simulation View Ready</span>
              <span style={{ fontSize: '0.75rem' }}>{previewItem.size} • Verified PDF Format</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button onClick={() => setPreviewItem(null)} className="btn btn-secondary">
                Close
              </button>
              <button
                onClick={() => {
                  downloadResource(previewItem.id);
                  setPreviewItem(null);
                }}
                className="btn btn-primary"
              >
                <Download size={16} /> Download Copy
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
