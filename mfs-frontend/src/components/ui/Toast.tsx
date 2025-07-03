import React, { createContext, useContext, useState } from 'react';

type ToastVariant = 'default' | 'destructive';

interface ToastProps {
  id: string;
  title: string;
  description: string;
  variant?: ToastVariant;
}

interface ToastContextType {
  toasts: ToastProps[];
  toast: (props: {
    title: string;
    description: string;
    variant?: ToastVariant;
  }) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastProps[]>([]);

  const toast = ({
    title,
    description,
    variant = 'default',
  }: {
    title: string;
    description: string;
    variant?: ToastVariant;
  }) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((currentToasts) => [...currentToasts, { id, title, description, variant }]);

    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      dismissToast(id);
    }, 5000);
  };

  const dismissToast = (id: string) => {
    setToasts((currentToasts) => currentToasts.filter((toast) => toast.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toasts, toast, dismissToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            {...toast}
            onDismiss={() => dismissToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const ToastItem: React.FC<ToastProps & { onDismiss: () => void }> = ({
  title,
  description,
  variant = 'default',
  onDismiss,
}) => {
  const bgColor = variant === 'destructive' ? 'bg-red-100' : 'bg-green-100';
  const textColor = variant === 'destructive' ? 'text-red-800' : 'text-green-800';
  const borderColor = variant === 'destructive' ? 'border-red-300' : 'border-green-300';

  return (
    <div
      className={`max-w-sm p-4 border rounded-md shadow-lg ${bgColor} ${textColor} ${borderColor}`}
    >
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-medium">{title}</h3>
          <p className="text-sm">{description}</p>
        </div>
        <button
          onClick={onDismiss}
          className="ml-4 text-lg font-semibold focus:outline-none"
        >
          &times;
        </button>
      </div>
    </div>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};