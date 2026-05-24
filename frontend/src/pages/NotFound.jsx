import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-screen bg-slate-50 dark:bg-[#0d0f14] flex items-center justify-center px-4">
    <div className="text-center animate-fade-in">
      <p className="text-7xl font-bold text-gradient mb-4">404</p>
      <h1 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Page not found</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/dashboard" className="btn-primary">
        Back to dashboard
      </Link>
    </div>
  </div>
);

export default NotFound;
