import React from 'react';
import { ProgressSpinner } from 'primereact/progressspinner';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  message?: string;
  overlay?: boolean;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'medium', 
  message = 'Loading...',
  overlay = false 
}) => {
  const getSize = () => {
    switch (size) {
      case 'small': return '30px';
      case 'large': return '80px';
      default: return '50px';
    }
  };

  const content = (
    <div className="flex flex-col items-center justify-center gap-4">
      <ProgressSpinner 
        style={{ width: getSize(), height: getSize() }} 
        strokeWidth="4" 
        fill="transparent"
        animationDuration="1s"
      />
      {message && (
        <p className="text-gray-600 text-sm font-medium">{message}</p>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white p-8 rounded-xl shadow-xl">
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8">
      {content}
    </div>
  );
};