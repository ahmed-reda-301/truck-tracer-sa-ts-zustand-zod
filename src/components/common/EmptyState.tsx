import React from 'react';
import { Button } from 'primereact/button';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  illustration?: 'truck' | 'map' | 'users' | 'reports' | 'settings' | 'search';
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  illustration = 'truck'
}) => {
  const getIllustrationIcon = () => {
    switch (illustration) {
      case 'truck': return 'pi pi-truck';
      case 'map': return 'pi pi-map';
      case 'users': return 'pi pi-users';
      case 'reports': return 'pi pi-chart-bar';
      case 'settings': return 'pi pi-cog';
      case 'search': return 'pi pi-search';
      default: return icon || 'pi pi-info-circle';
    }
  };

  const getIllustrationColor = () => {
    switch (illustration) {
      case 'truck': return 'text-blue-300';
      case 'map': return 'text-green-300';
      case 'users': return 'text-purple-300';
      case 'reports': return 'text-orange-300';
      case 'settings': return 'text-gray-300';
      case 'search': return 'text-indigo-300';
      default: return 'text-gray-300';
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      {/* Illustration */}
      <div className="relative mb-6">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center">
          <i className={`${getIllustrationIcon()} text-4xl ${getIllustrationColor()}`}></i>
        </div>
        {/* Decorative elements */}
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-100 rounded-full opacity-60"></div>
        <div className="absolute -bottom-1 -left-1 w-4 h-4 bg-green-100 rounded-full opacity-40"></div>
      </div>

      {/* Content */}
      <div className="text-center max-w-md">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
        {description && (
          <p className="text-gray-600 mb-6 leading-relaxed">{description}</p>
        )}
        
        {actionLabel && onAction && (
          <Button
            label={actionLabel}
            icon="pi pi-plus"
            className="bg-blue-600 border-blue-600 px-6 py-3"
            onClick={onAction}
          />
        )}
      </div>

      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-blue-50 rounded-full opacity-30 blur-xl"></div>
        <div className="absolute bottom-1/4 right-1/4 w-40 h-40 bg-green-50 rounded-full opacity-20 blur-xl"></div>
      </div>
    </div>
  );
};