import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Badge from '../components/common/Badge';
import Spinner from '../components/common/Spinner';

const tabs = [
  { id: 'summary', label: 'Summary' },
  { id: 'importantQuestions', label: 'Exam Questions' },
  { id: 'vivaQuestions', label: 'Viva Prep' },
  { id: 'pyqAnalysis', label: 'PYQ Analysis' },
];

const AISection = ({ content, loading, onRegenerate, canRegenerate }) => {
  if (loading) {
    return (
      <div className="space-y-3 py-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-4 rounded" style={{ width: `${85 - i * 5}%` }} />
        ))}
      </div>
    );
  }

  if (!content) {
    return (
      <div className="py-12 text-center">
        <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mb-3">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">Run AI analysis to generate this section</p>
      </div>
    );
  }

  return (
    <div>
      <div className="prose prose-sm dark:prose-invert max-w-none
        prose-headings:text-slate-900 dark:prose-headings:text-slate-100 prose-headings:font-semibold
        prose-p:text-slate-700 dark:prose-p:text-slate-300
        prose-li:text-slate-700 dark:prose-li:text-slate-300
        prose-strong:text-slate-900 dark:prose-strong:text-white
        prose-code:text-indigo-600 dark:prose-code:text-indigo-400
        prose-blockquote:border-indigo-400 prose-blockquote:text-slate-600 dark:prose-blockquote:text-slate-400
      ">
        <ReactMarkdown>{content}</ReactMarkdown>
      </div>
      {canRegenerate && (
        <button
          onClick={onRegenerate}
          className="mt-4 text-xs text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Regenerate
        </button>
      )}
    </div>
  );
};

const NoteDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [regenerating, setRegenerating] = useState('');
  const [activeTab, setActiveTab] = useState('summary');
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get(`/notes/${id}`);
        setNote(data);
        setEditForm({ title: data.title, subject: data.subject, unit: data.unit, year: data.year, type: data.type });
      } catch {
        toast.error('Note not found');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const { data } = await api.post(`/ai/analyze/${id}`);
      setNote(prev => ({ ...prev, ...data }));
      toast.success('AI analysis complete!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Analysis failed. Check your Gemini API key.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleRegenerate = async (section) => {
    setRegenerating(section);
    try {
      const { data } = await api.post(`/ai/regenerate/${id}`, { section });
      setNote(prev => ({ ...prev, [section]: data[section] }));
      toast.success('Section regenerated');
    } catch {
      toast.error('Regeneration failed');
    } finally {
      setRegenerating('');
    }
  };

  const handleSaveEdit = async () => {
    try {
      const { data } = await api.put(`/notes/${id}`, editForm);
      setNote(prev => ({ ...prev, ...data }));
      setEditing(false);
      toast.success('Changes saved');
    } catch {
      toast.error('Could not save changes');
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this note permanently?')) return;
    try {
      await api.delete(`/notes/${id}`);
      toast.success('Note deleted');
      navigate('/dashboard');
    } catch {
      toast.error('Could not delete note');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Spinner size="lg" />
      </div>
    );
  }

  const visibleTabs = note.type === 'pyq' ? tabs : tabs.filter(t => t.id !== 'pyqAnalysis');

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
        <Link to="/dashboard" className="hover:text-slate-900 dark:hover:text-white transition-colors">Dashboard</Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-white truncate">{note.title}</span>
      </div>

      <div className="card p-6">
        {editing ? (
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="label">Title</label>
                <input className="input" value={editForm.title} onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))} />
              </div>
              <div>
                <label className="label">Subject</label>
                <input className="input" value={editForm.subject} onChange={e => setEditForm(f => ({ ...f, subject: e.target.value }))} />
              </div>
              <div>
                <label className="label">Type</label>
                <select className="input" value={editForm.type} onChange={e => setEditForm(f => ({ ...f, type: e.target.value }))}>
                  <option value="notes">Notes</option>
                  <option value="pyq">Previous Year Questions</option>
                </select>
              </div>
              <div>
                <label className="label">Unit</label>
                <input className="input" value={editForm.unit} onChange={e => setEditForm(f => ({ ...f, unit: e.target.value }))} />
              </div>
              <div>
                <label className="label">Year</label>
                <input className="input" value={editForm.year} onChange={e => setEditForm(f => ({ ...f, year: e.target.value }))} />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button onClick={handleSaveEdit} className="btn-primary text-sm">Save changes</button>
              <button onClick={() => setEditing(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <Badge variant={note.type === 'pyq' ? 'amber' : 'indigo'}>
                  {note.type === 'pyq' ? 'PYQ Paper' : 'Notes'}
                </Badge>
                {note.isAnalyzed && <Badge variant="green">AI Analyzed</Badge>}
                {note.unit && <Badge>Unit {note.unit}</Badge>}
                {note.year && <Badge>{note.year}</Badge>}
              </div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{note.title}</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{note.subject}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {note.pdfUrl && (
                <a
                  href={`${import.meta.env.VITE_API_URL || ''}${note.pdfUrl}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-sm flex items-center gap-1.5"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  View PDF
                </a>
              )}
              <button onClick={() => setEditing(true)} className="btn-ghost text-sm">Edit</button>
              <button onClick={handleDelete} className="btn-ghost text-sm text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10">Delete</button>
            </div>
          </div>
        )}
      </div>

      {!note.isAnalyzed && !editing && (
        <div className="card p-6 border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-500/5">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Run AI Analysis</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Generate a summary, exam questions, viva prep{note.type === 'pyq' ? ', and PYQ trend analysis' : ''} using Gemini AI.
              </p>
            </div>
            <button
              onClick={handleAnalyze}
              disabled={analyzing}
              className="btn-primary flex items-center gap-2 shrink-0"
            >
              {analyzing ? <Spinner size="sm" /> : (
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              )}
              {analyzing ? 'Analyzing with AI...' : 'Analyze with AI'}
            </button>
          </div>
          {analyzing && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 text-center">
              This may take 30–60 seconds depending on document length
            </p>
          )}
        </div>
      )}

      {(note.isAnalyzed || note.summary) && (
        <div className="card overflow-hidden">
          <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
            {visibleTabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  px-5 py-3.5 text-sm font-medium whitespace-nowrap transition-all duration-150 border-b-2 -mb-px
                  ${activeTab === tab.id
                    ? 'border-indigo-600 dark:border-indigo-400 text-indigo-700 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            <AISection
              content={note[activeTab]}
              loading={analyzing || regenerating === activeTab}
              onRegenerate={() => handleRegenerate(activeTab)}
              canRegenerate={note.isAnalyzed}
            />
          </div>
        </div>
      )}

      {note.extractedText && (
        <details className="card overflow-hidden">
          <summary className="px-5 py-3.5 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 flex items-center gap-2 list-none">
            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Extracted Text
            <span className="text-xs text-slate-400 ml-1">({note.extractedText.length.toLocaleString()} chars)</span>
          </summary>
          <div className="px-5 pb-5 border-t border-slate-200 dark:border-slate-800">
            <pre className="mt-4 text-xs text-slate-600 dark:text-slate-400 whitespace-pre-wrap font-mono leading-relaxed max-h-64 overflow-y-auto">
              {note.extractedText}
            </pre>
          </div>
        </details>
      )}
    </div>
  );
};

export default NoteDetails;
