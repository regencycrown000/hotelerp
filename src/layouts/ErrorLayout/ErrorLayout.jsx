import { useRouteError, Link } from 'react-router-dom';
import { AlertTriangle, Home } from 'lucide-react';

export default function ErrorLayout({ code = 404, message = "Page not found" }) {
  const error = useRouteError();
  const displayMessage = error?.statusText || error?.message || message;
  const displayCode = error?.status || code;

  return (
    <div className="min-h-screen bg-surface-dark flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8 font-sans">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 mb-6 shadow-sm border border-red-100">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h1 className="text-4xl font-bold text-slate-900 tracking-tight mb-2">
          {displayCode === 404 ? '404' : 'Oops!'}
        </h1>
        <p className="text-lg text-slate-600 mb-8 max-w-md mx-auto">
          {displayCode === 404 
            ? "The page you are looking for doesn't exist or has been moved." 
            : displayMessage}
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 transition-colors"
        >
          <Home className="w-4 h-4 mr-2" />
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
