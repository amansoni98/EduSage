import { Link } from 'react-router-dom';
import Badge from '../common/Badge';

const NoteCard = ({ note, onDelete }) => {
  const dateStr = new Date(note.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

  return (
    <div className="card p-5 hover:shadow-md dark:hover:shadow-slate-900/60 transition-all duration-200 group flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onDelete(note._id)}
            className="p-1.5 rounded-md text-slate-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <Link to={`/notes/${note._id}`} className="flex-1 block">
        <h3 className="font-semibold text-slate-900 dark:text-white text-sm mb-1.5 line-clamp-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
          {note.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">{note.subject}</p>

        <div className="flex flex-wrap gap-1.5 mb-3">
          <Badge variant={note.type === 'pyq' ? 'amber' : 'indigo'}>
            {note.type === 'pyq' ? 'PYQ' : 'Notes'}
          </Badge>
          {note.unit && <Badge variant="default">Unit {note.unit}</Badge>}
          {note.year && <Badge variant="default">{note.year}</Badge>}
          {note.isAnalyzed && (
            <Badge variant="green">
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Analyzed
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 mt-auto">
        <span className="text-xs text-slate-400 dark:text-slate-500">{dateStr}</span>
        <Link
          to={`/notes/${note._id}`}
          className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          View →
        </Link>
      </div>
    </div>
  );
};

export default NoteCard;
