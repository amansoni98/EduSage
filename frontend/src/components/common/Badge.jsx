const variants = {
  default: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
  indigo: 'bg-indigo-100 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-400',
  purple: 'bg-purple-100 dark:bg-purple-500/15 text-purple-700 dark:text-purple-400',
  green: 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
  amber: 'bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400',
  red: 'bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-400',
};

const Badge = ({ children, variant = 'default', className = '' }) => {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
