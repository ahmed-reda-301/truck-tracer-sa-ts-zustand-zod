import React, { useState } from 'react';
import { Card } from 'primereact/card';
import { Chart } from 'primereact/chart';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Avatar } from 'primereact/avatar';
import { Badge } from 'primereact/badge';
import { ProgressBar } from 'primereact/progressbar';
import { Divider } from 'primereact/divider';
import { TruckMap } from '../maps/TruckMap';
import { useTripStore } from '../../store/tripStore';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: string;
  color: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo';
  trend?: {
    value: number;
    isPositive: boolean;
  };
  progress?: number;
  subtitle?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color, trend, progress, subtitle }) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600 text-blue-600 bg-blue-50',
    green: 'from-green-500 to-green-600 text-green-600 bg-green-50',
    yellow: 'from-yellow-500 to-yellow-600 text-yellow-600 bg-yellow-50',
    red: 'from-red-500 to-red-600 text-red-600 bg-red-50',
    purple: 'from-purple-500 to-purple-600 text-purple-600 bg-purple-50',
    indigo: 'from-indigo-500 to-indigo-600 text-indigo-600 bg-indigo-50'
  };

  const [gradientColor, textColor, lightBg] = colorClasses[color].split(' ');

  return (
    <Card className="h-full border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            {trend && (
              <Badge 
                value={`${trend.isPositive ? '+' : ''}${trend.value}%`} 
                severity={trend.isPositive ? 'success' : 'danger'}
                className="text-xs"
              />
            )}
          </div>
          
          <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
          
          {subtitle && (
            <p className="text-xs text-gray-500 mb-2">{subtitle}</p>
          )}

          {progress !== undefined && (
            <div className="mt-3">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-gray-500">التقدم</span>
                <span className="text-xs font-medium text-gray-700">{progress}%</span>
              </div>
              <ProgressBar value={progress} className="h-2" />
            </div>
          )}
        </div>
        
        <div className={`p-4 rounded-2xl bg-gradient-to-br ${gradientColor} ${lightBg} shadow-lg`}>
          <i className={`${icon} text-2xl text-white`}></i>
        </div>
      </div>
    </Card>
  );
};

export const EnhancedDashboard: React.FC = () => {
  const { trips } = useTripStore();
  const [selectedTrip, setSelectedTrip] = useState<any>(null);

  // Calculate statistics
  const totalTrips = trips.length;
  const activeTrips = trips.filter(trip => trip.status === 'in-progress').length;
  const completedTrips = trips.filter(trip => trip.status === 'completed').length;
  const scheduledTrips = trips.filter(trip => trip.status === 'scheduled').length;
  const totalRevenue = trips.reduce((sum, trip) => sum + (trip.price || 0), 0);
  const avgTripValue = totalTrips > 0 ? totalRevenue / totalTrips : 0;

  const stats = [
    {
      title: 'إجمالي الرحلات',
      value: totalTrips.toLocaleString(),
      icon: 'pi pi-map',
      color: 'blue' as const,
      trend: { value: 12, isPositive: true },
      subtitle: 'هذا الشهر'
    },
    {
      title: 'الرحلات النشطة',
      value: activeTrips,
      icon: 'pi pi-truck',
      color: 'green' as const,
      progress: totalTrips > 0 ? (activeTrips / totalTrips) * 100 : 0,
      subtitle: 'جارية الآن'
    },
    {
      title: 'الرحلات المكتملة',
      value: completedTrips,
      icon: 'pi pi-check-circle',
      color: 'indigo' as const,
      trend: { value: 8, isPositive: true },
      subtitle: 'تم إنجازها'
    },
    {
      title: 'الإيرادات الإجمالية',
      value: `${(totalRevenue / 1000).toFixed(1)}K`,
      icon: 'pi pi-dollar',
      color: 'purple' as const,
      trend: { value: 15, isPositive: true },
      subtitle: 'ريال سعودي'
    },
    {
      title: 'متوسط قيمة الرحلة',
      value: `${avgTripValue.toLocaleString('ar-SA', { maximumFractionDigits: 0 })}`,
      icon: 'pi pi-chart-line',
      color: 'yellow' as const,
      subtitle: 'ريال سعودي'
    },
    {
      title: 'الرحلات المجدولة',
      value: scheduledTrips,
      icon: 'pi pi-calendar',
      color: 'red' as const,
      progress: totalTrips > 0 ? (scheduledTrips / totalTrips) * 100 : 0,
      subtitle: 'في الانتظار'
    }
  ];

  // Chart data for revenue trend
  const revenueChartData = {
    labels: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو'],
    datasets: [
      {
        label: 'الإيرادات (ألف ريال)',
        data: [65, 59, 80, 81, 56, 85],
        fill: true,
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderColor: 'rgb(59, 130, 246)',
        tension: 0.4,
        pointBackgroundColor: 'rgb(59, 130, 246)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 6
      }
    ]
  };

  // Chart data for trips by status
  const statusChartData = {
    labels: ['مكتملة', 'جارية', 'مجدولة', 'متأخرة', 'ملغية'],
    datasets: [
      {
        data: [completedTrips, activeTrips, scheduledTrips, 2, 1],
        backgroundColor: [
          '#10B981',
          '#3B82F6',
          '#F59E0B',
          '#EF4444',
          '#6B7280'
        ],
        borderWidth: 0,
        hoverOffset: 10
      }
    ]
  };

  // Chart data for cargo types
  const cargoChartData = {
    labels: ['إلكترونيات', 'مواد غذائية', 'مواد بناء', 'مركبات', 'أخرى'],
    datasets: [
      {
        label: 'عدد الرحلات',
        data: [12, 19, 8, 5, 6],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(239, 68, 68, 0.8)',
          'rgba(107, 114, 128, 0.8)'
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)',
          'rgb(239, 68, 68)',
          'rgb(107, 114, 128)'
        ],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
          font: {
            family: 'Cairo'
          }
        }
      }
    }
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.1)'
        },
        ticks: {
          font: {
            family: 'Cairo'
          }
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            family: 'Cairo'
          }
        }
      }
    }
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.1)'
        },
        ticks: {
          font: {
            family: 'Cairo'
          }
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          font: {
            family: 'Cairo'
          }
        }
      }
    }
  };

  const getStatusSeverity = (status: string): "success" | "info" | "warning" | "danger" => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'info';
      case 'scheduled': return 'warning';
      case 'delayed': return 'warning';
      case 'cancelled': return 'danger';
      default: return 'info';
    }
  };

  const getStatusLabel = (status: string): string => {
    switch (status) {
      case 'completed': return 'مكتملة';
      case 'in-progress': return 'جارية';
      case 'scheduled': return 'مجدولة';
      case 'delayed': return 'متأخرة';
      case 'cancelled': return 'ملغية';
      default: return status;
    }
  };

  const tripBodyTemplate = (rowData: any) => {
    return (
      <div className="flex items-center gap-3">
        <Avatar
          label={rowData.customerName?.charAt(0).toUpperCase()}
          className="bg-blue-100 text-blue-700 w-10 h-10"
        />
        <div>
          <p className="font-medium text-gray-900">#{rowData.id}</p>
          <p className="text-sm text-gray-500">{rowData.customerName}</p>
        </div>
      </div>
    );
  };

  const routeBodyTemplate = (rowData: any) => {
    return (
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">{rowData.origin}</span>
        <i className="pi pi-arrow-left text-gray-400 text-xs"></i>
        <span className="text-sm font-medium">{rowData.destination}</span>
      </div>
    );
  };

  const statusBodyTemplate = (rowData: any) => {
    return (
      <Tag
        value={getStatusLabel(rowData.status)}
        severity={getStatusSeverity(rowData.status)}
        className="text-xs"
      />
    );
  };

  const actionBodyTemplate = (rowData: any) => {
    return (
      <div className="flex gap-1">
        <Button
          icon="pi pi-map"
          className="p-button-text p-button-sm text-blue-600"
          tooltip="عرض على الخريطة"
          tooltipOptions={{ position: 'top' }}
          onClick={() => setSelectedTrip(rowData)}
        />
        <Button
          icon="pi pi-eye"
          className="p-button-text p-button-sm text-green-600"
          tooltip="عرض التفاصيل"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-3">مرحباً بك في لوحة التحكم المتقدمة</h2>
              <p className="text-blue-100 text-lg">إدارة شاملة ومتطورة لأسطول الشاحنات والرحلات مع تتبع مباشر</p>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center gap-2">
                  <i className="pi pi-clock text-blue-200"></i>
                  <span className="text-blue-100">آخر تحديث: الآن</span>
                </div>
                <div className="flex items-center gap-2">
                  <i className="pi pi-shield text-blue-200"></i>
                  <span className="text-blue-100">النظام آمن ومحدث</span>
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative">
                <i className="pi pi-truck text-8xl text-blue-200 opacity-50"></i>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Map Section - Takes 2 columns */}
        <div className="xl:col-span-2">
          <TruckMap selectedTrip={selectedTrip} />
        </div>

        {/* Charts Section */}
        <div className="space-y-6">
          {/* Status Distribution */}
          <Card className="shadow-lg">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">ت��زيع حالة الرحلات</h3>
              <p className="text-sm text-gray-600">النسب المئوية لحالات الرحلات</p>
            </div>
            <div style={{ height: '250px' }}>
              <Chart type="doughnut" data={statusChartData} options={chartOptions} />
            </div>
          </Card>

          {/* Quick Actions */}
          <Card className="shadow-lg">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">إجراءات سريعة</h3>
              <p className="text-sm text-gray-600">العمليات الأكثر استخداماً</p>
            </div>
            <div className="space-y-3">
              <button className="w-full flex items-center gap-3 p-4 text-right rounded-xl border border-gray-200 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 hover:border-blue-200 transition-all duration-200">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-3 rounded-xl shadow-lg">
                  <i className="pi pi-plus text-white"></i>
                </div>
                <div>
                  <p className="font-medium text-gray-900">إضافة رحلة جديدة</p>
                  <p className="text-sm text-gray-500">إنشاء رحلة جديدة بسرعة</p>
                </div>
              </button>
              
              <button className="w-full flex items-center gap-3 p-4 text-right rounded-xl border border-gray-200 hover:bg-gradient-to-r hover:from-green-50 hover:to-emerald-50 hover:border-green-200 transition-all duration-200">
                <div className="bg-gradient-to-r from-green-500 to-green-600 p-3 rounded-xl shadow-lg">
                  <i className="pi pi-truck text-white"></i>
                </div>
                <div>
                  <p className="font-medium text-gray-900">إضافة شاحنة</p>
                  <p className="text-sm text-gray-500">تسجيل شاحنة جديدة</p>
                </div>
              </button>
              
              <button className="w-full flex items-center gap-3 p-4 text-right rounded-xl border border-gray-200 hover:bg-gradient-to-r hover:from-purple-50 hover:to-violet-50 hover:border-purple-200 transition-all duration-200">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-3 rounded-xl shadow-lg">
                  <i className="pi pi-chart-bar text-white"></i>
                </div>
                <div>
                  <p className="font-medium text-gray-900">عرض التقارير</p>
                  <p className="text-sm text-gray-500">تقارير مفصلة وإحصائي��ت</p>
                </div>
              </button>
            </div>
          </Card>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Revenue Chart */}
        <Card className="shadow-lg">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">تطور الإيرادات</h3>
            <p className="text-sm text-gray-600">الإيرادات الشهرية خلال الفترة الماضية</p>
          </div>
          <div style={{ height: '300px' }}>
            <Chart type="line" data={revenueChartData} options={lineChartOptions} />
          </div>
        </Card>

        {/* Cargo Types Chart */}
        <Card className="shadow-lg">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-gray-900">أنواع البضائع</h3>
            <p className="text-sm text-gray-600">توزيع الرحلات حسب نوع البضائع</p>
          </div>
          <div style={{ height: '300px' }}>
            <Chart type="bar" data={cargoChartData} options={barChartOptions} />
          </div>
        </Card>
      </div>

      {/* Recent Trips Table */}
      <Card className="shadow-lg">
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">الرحلات الأخيرة</h3>
              <p className="text-sm text-gray-600">آخر الرحلات المسجلة في النظام</p>
            </div>
            <Button
              label="عرض الكل"
              icon="pi pi-arrow-left"
              className="p-button-outlined"
            />
          </div>
        </div>

        <DataTable
          value={trips.slice(0, 8)}
          className="p-datatable-sm"
          emptyMessage="لا توجد رحلات"
          responsiveLayout="scroll"
          stripedRows
          paginator
          rows={5}
        >
          <Column
            header="الرحلة"
            body={tripBodyTemplate}
            style={{ minWidth: '200px' }}
          />
          <Column
            header="المسار"
            body={routeBodyTemplate}
            style={{ minWidth: '200px' }}
          />
          <Column
            header="الحالة"
            body={statusBodyTemplate}
            style={{ minWidth: '120px' }}
          />
          <Column
            field="price"
            header="السعر"
            body={(rowData) => `${rowData.price?.toLocaleString()} ر.س`}
            style={{ minWidth: '120px' }}
          />
          <Column
            header="الإجراءات"
            body={actionBodyTemplate}
            style={{ minWidth: '120px' }}
          />
        </DataTable>
      </Card>
    </div>
  );
};