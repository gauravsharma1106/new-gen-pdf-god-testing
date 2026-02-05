import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'loading';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    if (type !== 'loading') {
      const timer = setTimeout(onClose, 4000);
      return () => clearTimeout(timer);
    }
  }, [type, onClose]);

  const styles = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    loading: 'bg-white border-verdant-200 text-verdant-800'
  };

  const icons = {
    success: <CheckCircle size={20} className="text-green-600" />,
    error: <AlertCircle size={20} className="text-red-600" />,
    info: <Info size={20} className="text-blue-600" />,
    loading: <div className="animate-spin rounded-full h-5 w-5 border-2 border-verdant-600 border-t-transparent" />
  };

  return (
    <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-4 rounded-xl border shadow-2xl z-[100] min-w-[300px] animate-in fade-in slide-in-from-bottom-4 ${styles[type]}`}>
      <div className="shrink-0">{icons[type]}</div>
      <span className="text-sm font-semibold flex-1">{message}</span>
      {type !== 'loading' && (
        <button onClick={onClose} className="p-1 hover:bg-black/5 rounded-full transition-colors opacity-50 hover:opacity-100">
          <X size={16} />
        </button>
      )}
    </div>
  );
};