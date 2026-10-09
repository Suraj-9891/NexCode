import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { FiLoader } from 'react-icons/fi';
import { NexCodeIcon } from './NexCodeLogo';

function ProtectedRoute({ children, authChecked = true }) {
  const { userData } = useSelector((state) => state.user);
  const location = useLocation();

  // If still checking initial user session from /api/me, show clean splash screen
  if (!authChecked) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 dark:bg-[#07070c] text-slate-800 dark:text-slate-200 font-sans transition-colors">
        <div className="relative mb-4 flex items-center justify-center">
          <span className="absolute inset-0 rounded-2xl bg-indigo-500/25 blur-lg animate-pulse" />
          <NexCodeIcon size="xl" className="shadow-lg" />
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
          <FiLoader className="animate-spin text-indigo-500" />
          <span>Initializing NexCode Cloud Workspace...</span>
        </div>
      </div>
    );
  }

  // If not authenticated, redirect to Homepage with query param to open login modal
  if (!userData) {
    return <Navigate to="/?auth=login" state={{ from: location }} replace />;
  }

  return children;
}

export default ProtectedRoute;
