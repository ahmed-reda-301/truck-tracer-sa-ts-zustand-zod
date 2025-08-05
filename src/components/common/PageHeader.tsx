import React from 'react';
import { Button } from 'primereact/button';
import { BreadCrumb } from 'primereact/breadcrumb';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: string;
  breadcrumbs?: Array<{ label: string; url?: string }>;
  actions?: React.ReactNode;
  gradient?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  icon,
  breadcrumbs,
  actions,
  gradient = false
}) => {
  const breadcrumbItems = breadcrumbs?.map(item => ({
    label: item.label,
    command: item.url ? () => { window.location.href = item.url!; } : undefined
  }));

  const home = { icon: 'pi pi-home', command: () => { window.location.href = '/'; } };

  return (
    <div className={`
      ${gradient 
        ? 'bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white' 
        : 'bg-white border border-gray-200'
      } 
      px-8 py-8 mb-8 rounded-2xl shadow-lg backdrop-blur-sm
      ${gradient ? 'shadow-blue-500/25' : 'shadow-gray-200/50'}
      fade-in
    `}>
      {/* Breadcrumbs */}
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="mb-6">
          <BreadCrumb 
            model={breadcrumbItems} 
            home={home}
            className={`${gradient ? 'text-white' : ''} bg-transparent border-0 p-0`}
          />
        </div>
      )}

      {/* Header Content */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div className="flex items-center gap-6">
          {icon && (
            <div className={`
              flex items-center justify-center w-16 h-16 rounded-2xl shadow-lg
              ${gradient 
                ? 'bg-white/20 backdrop-blur-sm border border-white/30' 
                : 'bg-gradient-to-r from-blue-500 to-indigo-600'
              }
            `}>
              <i className={`${icon} text-2xl ${gradient ? 'text-white' : 'text-white'}`}></i>
            </div>
          )}
          <div>
            <h1 className={`
              text-3xl lg:text-4xl font-bold mb-2
              ${gradient ? 'text-white' : 'bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent'}
            `}>
              {title}
            </h1>
            {subtitle && (
              <p className={`
                text-lg
                ${gradient ? 'text-blue-100' : 'text-gray-600'}
              `}>
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        {actions && (
          <div className="flex items-center gap-4 flex-wrap">
            {actions}
          </div>
        )}
      </div>

      {/* Decorative Elements */}
      {gradient && (
        <>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16 blur-xl"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12 blur-xl"></div>
        </>
      )}
    </div>
  );
};