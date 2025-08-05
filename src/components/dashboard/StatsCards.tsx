import React from 'react';
import { Card } from 'primereact/card';
import { ProgressBar } from 'primereact/progressbar';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
  trend?: {
    value: number;
    isPositive: boolean;
  };
  progress?: number;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, trend, progress }) => {
  const colorClasses = {
    blue: 'bg-blue-500 text-blue-600 bg-blue-50',
    green: 'bg-green-500 text-green-600 bg-green-50',
    yellow: 'bg-yellow-500 text-yellow-600 bg-yellow-50',
    red: 'bg-red-500 text-red-600 bg-red-50',
    purple: 'bg-purple-500 text-purple-600 bg-purple-50'
  };

  const [bgColor, textColor, lightBg] = colorClasses[color].split(' ');

  return (
    <Card className="h-full border-0 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mb-2">{value}</p>
          
          {trend && (
            <div className="flex items-center gap-1">
              <i className={`pi ${trend.isPositive ? 'pi-arrow-up text-green-500' : 'pi-arrow-down text-red-500'} text-sm`}></i>
              <span className={`text-sm font-medium ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(trend.value)}%
              </span>
              <span className="text-sm text-gray-500">من الشهر الماضي</span>
            </div>
          )}

          {progress !== undefined && (
            <div className="mt-3">
              <ProgressBar value={progress} className="h-2" />
              <p className="text-xs text-gray-500 mt-1">{progress}% مكتمل</p>
            </div>
          )}
        </div>
        
        <div className={`p-3 rounded-lg ${lightBg}`}>
          <i className={`${icon} text-xl ${textColor}`}></i>
        </div>
      </div>
    </Card>
  );
};

export const StatsCards: React.FC = () => {
  const stats = [
    {
      title: 'إجمالي الرحلات',
      value: '1,234',
      icon: 'pi pi-map',
      color: 'blue' as const,
      trend: { value: 12, isPositive: true }
    },
    {
      title: 'الرحلات النشطة',
      value: '87',
      icon: 'pi pi-truck',
      color: 'green' as const,
      trend: { value: 8, isPositive: true }
    },
    {
      title: 'الشاحنات المتاحة',
      value: '45',
      icon: 'pi pi-check-circle',
      color: 'yellow' as const,
      progress: 75
    },
    {
      title: 'الإيرادات الشهرية',
      value: '₹2.4M',
      icon: 'pi pi-dollar',
      color: 'purple' as const,
      trend: { value: 15, isPositive: true }
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
};