import React, { useState, useEffect } from 'react';
import { useApiError } from '../hooks/useApiError';
import ErrorDisplay from '../ui/ErrorDisplay';
import { api } from '../../lib/utils';

// Example component showing how to use error handling
const ErrorHandlingExample: React.FC = () => {
  const [data, setData] = useState(null);
  const { error, isLoading, handleError, clearError, retry, goToDashboard } = useApiError();

  const fetchData = async () => {
    try {
      const response = await api.get('/api/members');
      setData(response.data);
    } catch (err) {
      handleError(err, 'fetching members');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRetry = () => {
    retry(fetchData);
  };

  // Show error if there is one
  if (error) {
    return (
      <div className="p-6">
        <ErrorDisplay
          error={error}
          onRetry={handleRetry}
          onGoHome={goToDashboard}
          onDismiss={clearError}
        />
      </div>
    );
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  // Show data
  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">Data Loaded Successfully</h2>
      <pre className="bg-gray-100 p-4 rounded">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
};

export default ErrorHandlingExample; 