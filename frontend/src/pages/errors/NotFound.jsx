import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center space-y-6">
      <div className="p-4 bg-rose-500/10 text-rose-400 rounded-full animate-bounce">
        <AlertCircle size={48} />
      </div>
      <div className="space-y-2">
        <h1 className="text-4xl font-extrabold tracking-tight">404 - Page Not Found</h1>
        <p className="text-slate-500 max-w-sm mx-auto text-sm">
          The dashboard route you requested does not exist or has been suspended.
        </p>
      </div>
      <button onClick={() => navigate('/')} className="btn-primary">
        Return to Dashboard
      </button>
    </div>
  );
};

export default NotFound;
