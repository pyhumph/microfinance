import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAuthData } from '../../utils/cookieUtils';

interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: any;
}

interface ErrorState {
  error: ApiError | null;
  isLoading: boolean;
  retryCount: number;
}

export const useApiError = () => {
  const [errorState, setErrorState] = useState<ErrorState>({
    error: null,
    isLoading: false,
    retryCount: 0,
  });
  const navigate = useNavigate();

  const handleError = useCallback((error: any, context?: string) => {
    console.error(`API Error in ${context || 'unknown context'}:`, error);

    let apiError: ApiError = {
      message: 'An unexpected error occurred. Please try again.',
    };

    // Handle different types of errors
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;
      apiError.status = status;
      
      switch (status) {
        case 400:
          apiError.message = data?.message || 'Invalid request. Please check your input.';
          break;
        case 401:
          apiError.message = 'Your session has expired. Please log in again.';
          // Redirect to login after a delay
          setTimeout(() => {
            clearAuthData();
            navigate('/signin');
          }, 2000);
          break;
        case 403:
          apiError.message = 'You do not have permission to perform this action.';
          break;
        case 404:
          apiError.message = 'The requested resource was not found.';
          break;
        case 422:
          apiError.message = data?.message || 'Validation failed. Please check your input.';
          break;
        case 429:
          apiError.message = 'Too many requests. Please wait a moment and try again.';
          break;
        case 500:
          apiError.message = 'Server error. Please try again later.';
          break;
        case 503:
          apiError.message = 'Service temporarily unavailable. Please try again later.';
          break;
        default:
          apiError.message = data?.message || 'An error occurred. Please try again.';
      }
      
      apiError.details = data;
    } else if (error.request) {
      // Network error
      apiError.message = 'Network error. Please check your connection and try again.';
      apiError.code = 'NETWORK_ERROR';
    } else {
      // Other errors
      apiError.message = error.message || 'An unexpected error occurred.';
    }

    setErrorState(prev => ({
      ...prev,
      error: apiError,
      isLoading: false,
    }));
  }, [navigate]);

  const clearError = useCallback(() => {
    setErrorState(prev => ({
      ...prev,
      error: null,
    }));
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setErrorState(prev => ({
      ...prev,
      isLoading: loading,
    }));
  }, []);

  const retry = useCallback((retryFunction: () => Promise<any>) => {
    setErrorState(prev => ({
      ...prev,
      error: null,
      isLoading: true,
      retryCount: prev.retryCount + 1,
    }));

    return retryFunction().catch((error) => {
      handleError(error);
      throw error;
    });
  }, [handleError]);

  const goToDashboard = useCallback(() => {
    clearError();
    navigate('/dashboard');
  }, [clearError, navigate]);

  const goBack = useCallback(() => {
    clearError();
    window.history.back();
  }, [clearError]);

  return {
    error: errorState.error,
    isLoading: errorState.isLoading,
    retryCount: errorState.retryCount,
    handleError,
    clearError,
    setLoading,
    retry,
    goToDashboard,
    goBack,
  };
}; 