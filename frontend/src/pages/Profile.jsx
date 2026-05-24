import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import api from '../api/axios';
import Spinner from '../components/common/Spinner';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name cannot be empty'); return; }
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', { name: form.name });
      updateUser({ name: data.name });
      toast.success('Profile updated');
    } catch {
      toast.error('Could not save changes');
    } finally {
      setSaving(false);
    }
  };

  const joinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : '';

  return (
    <div className="max-w-xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your account settings</p>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            {joinDate && <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">Member since {joinDate}</p>}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Full name</label>
            <input
              type="text"
              className="input"
              value={form.name}
              onChange={e => setForm({ name: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Email address</label>
            <input
              type="email"
              className="input opacity-60 cursor-not-allowed"
              value={user?.email || ''}
              readOnly
            />
            <p className="text-xs text-slate-400 mt-1">Email cannot be changed</p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            {saving && <Spinner size="sm" />}
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </div>

      <div className="card p-6">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">About EduSage AI</h3>
        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
          <p>EduSage AI is an AI-powered study platform for college students.</p>
          <p>Upload your notes and PYQ papers, and let Gemini AI generate summaries, exam questions, viva questions, and trend analysis.</p>
          <p className="text-xs text-slate-400 dark:text-slate-500 pt-2">Powered by Google Gemini · Built with MERN Stack</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
