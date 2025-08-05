import React from 'react';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { useTripStore } from '../../store/tripStore';

export const RecentTrips: React.FC = () => {
  const { trips } = useTripStore();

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

  const statusBodyTemplate = (rowData: any) => {
    return (
      <Tag 
        value={getStatusLabel(rowData.status)} 
        severity={getStatusSeverity(rowData.status)}
        className="text-xs"
      />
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

  const customerBodyTemplate = (rowData: any) => {
    return (
      <div className="flex items-center gap-2">
        <Avatar 
          label={rowData.customerName?.charAt(0).toUpperCase()} 
          className="bg-blue-100 text-blue-700 w-8 h-8 text-sm"
        />
        <div>
          <p className="text-sm font-medium text-gray-900">{rowData.customerName}</p>
          <p className="text-xs text-gray-500">{rowData.customerPhone}</p>
        </div>
      </div>
    );
  };

  const priceBodyTemplate = (rowData: any) => {
    return (
      <span className="font-semibold text-green-600">
        {rowData.price?.toLocaleString()} ر.س
      </span>
    );
  };

  const actionBodyTemplate = (rowData: any) => {
    return (
      <div className="flex gap-1">
        <Button
          icon="pi pi-eye"
          className="p-button-text p-button-sm"
          tooltip="عرض التفاصيل"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-pencil"
          className="p-button-text p-button-sm"
          tooltip="تعديل"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const cardHeader = (
    <div className="flex justify-between items-center">
      <div>
        <h3 className="text-lg font-semibold text-gray-900">الرحلات الأخيرة</h3>
        <p className="text-sm text-gray-600">آخر 10 رحلات تم إنشاؤها</p>
      </div>
      <Button
        label="عرض الكل"
        icon="pi pi-arrow-left"
        className="p-button-text p-button-sm"
      />
    </div>
  );

  return (
    <Card header={cardHeader} className="shadow-sm">
      <DataTable
        value={trips.slice(0, 10)}
        className="p-datatable-sm"
        emptyMessage="لا توجد رحلات"
        responsiveLayout="scroll"
        stripedRows
      >
        <Column 
          field="id" 
          header="رقم الرحلة" 
          style={{ minWidth: '100px' }}
          body={(rowData) => (
            <span className="font-mono text-sm text-blue-600">#{rowData.id}</span>
          )}
        />
        <Column 
          header="المسار" 
          body={routeBodyTemplate} 
          style={{ minWidth: '200px' }} 
        />
        <Column 
          header="العميل" 
          body={customerBodyTemplate} 
          style={{ minWidth: '180px' }} 
        />
        <Column 
          header="الحالة" 
          body={statusBodyTemplate} 
          style={{ minWidth: '100px' }} 
        />
        <Column 
          header="السعر" 
          body={priceBodyTemplate} 
          style={{ minWidth: '120px' }} 
        />
        <Column 
          header="الإجراءات" 
          body={actionBodyTemplate} 
          style={{ minWidth: '100px' }} 
        />
      </DataTable>
    </Card>
  );
};