import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Spinner from '../components/common/Spinner';

const Upload = () => {
  const [form, setForm] = useState({ title: '', subject: '', unit: '', year: '', type: 'notes' });
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();
  const navigate = useNavigate();

  const handleFile = (f) => {
    if (!f) return;
    if (f.type !== 'application/pdf') {
      toast.error('Only PDF files are supported');
      return;
    }
    if (f.size > 20 * 1024 * 1024) {
      toast.error('File size must be under 20MB');
      return;
    }
    setFile(f);
    if (!form.title) {
      setForm(prev => ({ ...prev, title: f.name.replace('.pdf', '') }));
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { toast.error('Please select a PDF file'); return; }
    if (!form.title || !form.subject) { toast.error('Title and subject are required'); return; }

    setUploading(true);
    const fd = new FormData();
    fd.append('pdf', file);
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));

    try {
      const { data } = await api.post('/notes/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('PDF uploaded successfully!');
      navigate(`/notes/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Upload PDF</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload your notes or PYQ papers for AI analysis</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div
          className={`
            card p-8 border-2 border-dashed transition-all duration-200 cursor-pointer text-center
            ${dragging
              ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-500/5'
              : file
              ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/5'
              : 'border-slate-300 dark:border-slate-700 hover:border-indigo-400 dark:hover:border-indigo-500'
            }
          `}
          onClick={() => fileRef.current.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".pdf"
            ref={fileRef}
            className="hidden"
            onChange={e => handleFile(e.target.files[0])}
          />

          {file ? (
            <div className="space-y-2">
              <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="font-medium text-slate-900 dark:text-white text-sm">{file.name}</p>
              <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              <button
                type="button"
                onClick={e => { e.stopPropagation(); setFile(null); }}
                className="text-xs text-red-500 hover:underline"
              >
                Remove file
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Drop your PDF here, or <span className="text-indigo-600 dark:text-indigo-400">browse</span>
                </p>
                <p className="text-xs text-slate-400 mt-1">PDF files up to 20MB</p>
              </div>
            </div>
          )}
        </div>

        <div className="card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Document details</h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="label">Title <span className="text-red-500">*</span></label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Data Structures Unit 3 Notes"
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              />
            </div>

            <div>
              <label className="label">Subject <span className="text-red-500">*</span></label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Data Structures"
                value={form.subject}
                onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
              />
            </div>

            <div>
              <label className="label">Type</label>
              <select
                className="input"
                value={form.type}
                onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              >
                <option value="notes">Notes</option>
                <option value="pyq">Previous Year Questions</option>
              </select>
            </div>

            <div>
              <label className="label">Unit / Module</label>
              <input
                type="text"
                className="input"
                placeholder="e.g. 3"
                value={form.unit}
                onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
              />
            </div>

            <div>
              <label className="label">Year</label>
              <input
                type="text"
                className="input"
                placeholder="e.g. 2023"
                value={form.year}
                onChange={e => setForm(f => ({ ...f, year: e.target.value }))}
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={uploading || !file}
          className="btn-primary w-full flex items-center justify-center gap-2 py-3"
        >
          {uploading ? <Spinner size="sm" /> : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          )}
          {uploading ? 'Uploading & extracting text...' : 'Upload PDF'}
        </button>
      </form>
    </div>
  );
};

export default Upload;
