import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertTriangle } from 'lucide-react';
import Button from '../components/common/Button.jsx';

/**
 * 404 Error page view for unrecognized routing paths.
 */
const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 animate-fadeIn">
      <div className="w-16 h-16 rounded-3xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4 shadow-sm">
        <AlertTriangle className="w-8 h-8" />
      </div>
      <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">404 - Page Not Found</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mt-2 mb-6">
        The link you followed may be broken, or the page may have been removed or migrated as part of the Phase 1 foundation setup.
      </p>
      <Link to="/">
        <Button variant="primary">
          <Home className="w-4 h-4" />
          <span>Return to Feed</span>
        </Button>
      </Link>
    </div>
  );
};

export default NotFound;
