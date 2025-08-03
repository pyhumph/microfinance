import React from 'react';
import { AlertTriangle, RefreshCw, Home, ArrowLeft, X } from 'lucide-react';

interface ErrorDisplayProps {
  error: {
    message: string;
    status?: number;
    code?: string;
  } | null;
  onRetry?: () => void;
  onGoHome?: () => void;
  onGoBack?: () => void;
  onDismiss?: () => void;
  showActions?: boolean;
  className?: string;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  onGoHome,
  onGoBack,
  onDismiss,
  showActions = true,
  className = '',
}) => {
  if (!error) return null;

  const getErrorIcon = () => {
    if (error.status === 401) return '🔐';
    if (error.status === 403) return '🚫';
    if (error.status === 404) return '🔍';
    if (error.status === 429) return '⏰';
    if (error.status >= 500) return '🔧';
    if (error.code === 'NETWORK_ERROR') return '📡';
    return '⚠️';
  };

  const getErrorColor = () => {
    if (error.status === 401 || error.status === 403) return 'border-red-200 bg-red-50 text-red-800';
    if (error.status === 404) return 'border-yellow-200 bg-yellow-50 text-yellow-800';
    if (error.status === 429) return 'border-orange-200 bg-orange-50 text-orange-800';
    if (error.status >= 500) return 'border-red-200 bg-red-50 text-red-800';
    if (error.code === 'NETWORK_ERROR') return 'border-blue-200 bg-blue-50 text-blue-800';
    return 'border-red-200 bg-red-50 text-red-800';
  };

  return (
    <div className={`rounded-lg border p-4 ${getErrorColor()} ${className}`}>
      <div className="flex items-start">
        <div className="flex-shrink-0">
          <span className="text-lg">{getErrorIcon()}</span>
        </div>
        
        <div className="ml-3 flex-1">
          <h3 className="text-sm font-medium">
            {error.status ? `Error ${error.status}` : 'Error'}
          </h3>
          <p className="mt-1 text-sm">{error.message}</p>
          
          {showActions && (onRetry || onGoHome || onGoBack) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {onRetry && (
                <button
                  onClick={onRetry}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <RefreshCw className="h-3 w-3 mr-1" />
                  Try Again
                </button>
              )}
              
              {onGoBack && (
                <button
                  onClick={onGoBack}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <ArrowLeft className="h-3 w-3 mr-1" />
                  Go Back
                </button>
              )}
              
              {onGoHome && (
                <button
                  onClick={onGoHome}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Home className="h-3 w-3 mr-1" />
                  Dashboard
                </button>
              )}
            </div>
          )}
        </div>
        
        {onDismiss && (
          <div className="ml-auto pl-3">
            <button
              onClick={onDismiss}
              className="inline-flex text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ErrorDisplay; 