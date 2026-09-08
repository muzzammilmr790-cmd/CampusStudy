import React, { useState } from 'react';
import { useStudy } from '../context/StudyContext';
import { useToast } from '../context/ToastContext';
import { ResourceItem, ResourceType, SubjectCategory } from '../types';
import { SupabaseService } from '../services/supabaseService';
import { Modal } from '../components/common/Modal';
import { useDebounce } from '../hooks/useDebounce';
import { 
  BookOpen, 
  Search, 
  Download, 
  FileText, 
  Plus, 
  Eye, 
  Star, 
  Tag, 
  Filter,
  CheckCircle2,
  FolderDown,
  Upload,
  Loader2,
  AlertCircle
} from 'lucide-react';

export const ResourcesPage: React.FC = () => {
  const { resources, addResource, downloadResource, rateResource, user } = useStudy();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 250);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [previewItem, setPreviewItem] = useState<ResourceItem | null>(null);
  const [hoverRating, setHoverRating] = useState<number>(0);

  // Upload Form State
  const [title, setTitle] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [subject, setSubject] = useState<SubjectCategory>('Computer Science');
  const [type, setType] = useState<ResourceType>('Cheatsheet');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const categories = [
    'All',
    'Computer Science',
    'Mathematics',
    'Natural Sciences',
    'Business & Economics',
    'Medicine & Health'
  ];

  const types = ['All', 'Cheatsheet', 'Lecture Slides', 'Summary Notes', 'Past Exam', 'PDF'];

  const filteredResources = resources.filter((res) => {
    const matchesCat = selectedCategory === 'All' || res.subject === selectedCategory;
    const matchesType = selectedType === 'All' || res.type === selectedType;
    const cleanSearch = debouncedSearch.trim().toLowerCase();
    if (!cleanSearch) return matchesCat && matchesType;

    const matchesSearch =
      res.title.toLowerCase().includes(cleanSearch) ||
      res.courseCode.toLowerCase().includes(cleanSearch) ||
      res.tags.some((t) => t.toLowerCase().includes(cleanSearch)) ||
      res.author.toLowerCase().includes(cleanSearch);
    return matchesCat && matchesType && matchesSearch;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setSelectedFile(null);
      return;
    }

    const validation = SupabaseService.validateResourceFile(file);
    if (!validation.valid) {
      showToast('Invalid File', validation.error || 'File validation failed', 'error');
      e.target.value = '';
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !courseCode.trim()) {
      showToast('Required Fields', 'Please specify a title and course code.', 'warning');
      return;
    }

    setIsUploading(true);
    let uploadedFileUrl: string | undefined = undefined;
    let computedSize = selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : '2.5 MB';

    if (selectedFile) {
      const validation = SupabaseService.validateResourceFile(selectedFile);
      if (!validation.valid) {
        showToast('Upload Error', validation.error || 'File check failed.', 'error');
        setIsUploading(false);
        return;
      }

      const url = await SupabaseService.uploadResourceFile(selectedFile);
      if (url) {
        uploadedFileUrl = url;
      }
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    await addResource({
      title: title.trim(),
      courseCode: courseCode.trim().toUpperCase(),
      subject,
      type,
      size: computedSize,
      author: user.name,
      description: description.trim() || 'Student-contributed study material.',
      fileUrl: uploadedFileUrl,
      tags: tags.length > 0 ? tags : [courseCode, type]
    });

    setIsUploading(false);
    setIsUploadOpen(false);
    setTitle('');
    setCourseCode('');
    setDescription('');
    setTagsInput('');
    setSelectedFile(null);
  };

  const handleDownloadItem = (res: ResourceItem) => {
    downloadResource(res.id);
    if (res.fileUrl && (res.fileUrl.startsWith('https://') || res.fileUrl.startsWith('http://'))) {
      window.open(res.fileUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
      {/* Header Banner */}
      <div
        className="glass-panel"
        style={{
          borderRadius: 'var(--radius-xl)',
          padding: '2.5rem 2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1.5rem'
        }}
      >
        <div style={{ maxWidth: '600px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="badge badge-indigo">Supabase Cloud Vault</span>
            <span className="badge badge-emerald">Verified Peer Notes</span>
          </div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
            Academic Resource Vault
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6 }}>
            Access curated lecture summaries, exam cheat sheets, and problem sets shared by top students across Berkeley, MIT, and Stanford.
          </p>
        </div>

        <button
          onClick={() => setIsUploadOpen(true)}
          className="btn btn-primary"
          style={{ padding: '0.85rem 1.5rem', fontSize: '0.95rem' }}
        >
          <Plus size={18} /> Upload Study Material
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="glass-card"
        style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem'
        }}
      >
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {/* Search Input */}
          <div style={{ flex: '1 1 320px', position: 'relative' }}>
            <Search
              size={18}
              style={{
                position: 'absolute',
                left: '1rem',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)'
              }}
            />
            <input
              type="text"
              placeholder="Search by course code, title, tags, or author..."
              className="input-control"
              style={{ paddingLeft: '2.75rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Type Filter */}
          <div style={{ minWidth: '180px' }}>
            <select
              className="input-control"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="All">All Formats</option>
              {types.filter(t => t !== 'All').map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
              style={{ whiteSpace: 'nowrap' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Resources Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '1.5rem'
        }}
      >
        {filteredResources.map((res) => (
          <div
            key={res.id}
            className="glass-card"
            style={{
              padding: '1.5rem',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '1rem',
              transition: 'transform var(--transition-fast)'
            }}
          >
            <div>
              {/* Card Header Badges */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                <span className="badge badge-indigo">{res.courseCode}</span>
                <span className="badge badge-cyan">{res.type}</span>
              </div>

              {/* Title */}
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: 1.4, marginBottom: '0.5rem' }}>
                {res.title}
              </h3>

              {/* Description */}
              <p
                style={{
                  fontSize: '0.875rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.5,
                  marginBottom: '1rem'
                }}
              >
                {res.description}
              </p>

              {/* Tags */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1rem' }}>
                {res.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: '0.72rem',
                      padding: '0.2rem 0.5rem',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-tertiary)',
                      color: 'var(--text-muted)'
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom Meta & Actions */}
            <div
              style={{
                paddingTop: '0.85rem',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <div>By {res.author}</div>
                <div>{res.size} • ⭐ {res.rating} ({res.downloads} downloads)</div>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem' }}>
                <button
                  onClick={() => setPreviewItem(res)}
                  className="btn btn-sm btn-secondary"
                  title="Preview"
                >
                  <Eye size={14} /> Preview
                </button>
                <button
                  onClick={() => handleDownloadItem(res)}
                  className="btn btn-sm btn-primary"
                  title="Download"
                >
                  <Download size={14} /> Download
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload Material Modal */}
      <Modal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} title="Share Academic Material">
        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Course Code *
              </label>
              <input
                type="text"
                placeholder="e.g. CS-189"
                className="input-control"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Document Title *
              </label>
              <input
                type="text"
                placeholder="e.g. Midterm 1 Formula Sheet & Derivations"
                className="input-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Subject Category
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
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Resource Type
              </label>
              <select
                className="input-control"
                value={type}
                onChange={(e) => setType(e.target.value as ResourceType)}
              >
                <option value="Cheatsheet">Cheatsheet</option>
                <option value="Lecture Slides">Lecture Slides</option>
                <option value="Summary Notes">Summary Notes</option>
                <option value="Past Exam">Past Exam</option>
                <option value="PDF">PDF</option>
              </select>
            </div>
          </div>

          {/* File Attachment to Supabase Storage */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Attach Document (PDF, Slides, Docx)
            </label>
            <input
              type="file"
              className="input-control"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.png,.jpg,.jpeg,.zip"
              onChange={handleFileChange}
            />
            {selectedFile ? (
              <span style={{ fontSize: '0.75rem', color: 'var(--accent-emerald)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <CheckCircle2 size={12} />
                Selected: {selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
              </span>
            ) : (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>
                Supported: PDF, Slides, Word, Markdown, Zip, Images (Max 15 MB)
              </span>
            )}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Description & Highlights
            </label>
            <textarea
              rows={3}
              placeholder="What topics are covered in this cheat sheet or slide deck?"
              className="input-control"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Tags (comma-separated)
            </label>
            <input
              type="text"
              placeholder="Midterm, Formulas, SVM, Proofs"
              className="input-control"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setIsUploadOpen(false)} className="btn btn-secondary" disabled={isUploading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isUploading}>
              {isUploading ? (
                <>
                  <Loader2 size={16} className="spin-animation" /> Uploading to Supabase...
                </>
              ) : (
                <>
                  <Upload size={16} /> Publish to Vault
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Modal */}
      {previewItem && (
        <Modal isOpen={!!previewItem} onClose={() => { setPreviewItem(null); setHoverRating(0); }} title={`Preview: ${previewItem.title}`}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--bg-tertiary)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                <span className="badge badge-cyan">{previewItem.courseCode}</span>
                <span className="badge badge-indigo">{previewItem.type}</span>
                <span className="badge badge-emerald">⭐ {previewItem.rating} / 5.0</span>
              </div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                {previewItem.description}
              </p>
            </div>

            <div
              style={{
                height: '160px',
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
              <FileText size={38} color="var(--accent-secondary)" style={{ marginBottom: '0.5rem' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{previewItem.title}</span>
              <span style={{ fontSize: '0.75rem' }}>Uploaded by {previewItem.author} • {previewItem.size}</span>
            </div>

            {/* Interactive Rating Section */}
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.5rem'
              }}
            >
              <div>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, display: 'block', color: 'var(--text-primary)' }}>
                  Rate this study resource:
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Help fellow university peers find high-quality notes
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => {
                      rateResource(previewItem.id, star);
                      setPreviewItem((prev) => prev ? { ...prev, rating: Number(((prev.rating * 4 + star) / 5).toFixed(1)) } : null);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: '4px',
                      cursor: 'pointer',
                      fontSize: '1.25rem',
                      color: (hoverRating || Math.round(previewItem.rating)) >= star ? '#f59e0b' : 'var(--text-muted)',
                      transition: 'transform 0.15s ease'
                    }}
                    aria-label={`Rate ${star} stars`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button onClick={() => { setPreviewItem(null); setHoverRating(0); }} className="btn btn-secondary">
                Close
              </button>
              <button
                onClick={() => {
                  handleDownloadItem(previewItem);
                  setPreviewItem(null);
                }}
                className="btn btn-primary"
              >
                <Download size={16} /> Download File
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
