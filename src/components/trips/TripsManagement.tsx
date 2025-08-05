import React, { useState, useEffect } from 'react';
import { Card } from 'primereact/card';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { InputText } from 'primereact/inputtext';
import { Dropdown } from 'primereact/dropdown';
import { Calendar } from 'primereact/calendar';
import { Avatar } from 'primereact/avatar';
import { Badge } from 'primereact/badge';
import { Toolbar } from 'primereact/toolbar';
import { FilterMatchMode } from 'primereact/api';
import { useTripSelectors, useTripActions } from '../../store/tripStore';
import { CreateTripForm } from './CreateTripForm';

export const TripsManagement: React.FC = () => {
  const trips = useTripSelectors.trips();
  const loading = useTripSelectors.loading();
  const { fetchTrips } = useTripActions();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [globalFilterValue, setGlobalFilterValue] = useState('');
  const [filters, setFilters] = useState({
    global: { value: null as string | null, matchMode: FilterMatchMode.CONTAINS },
    status: { value: null as string | null, matchMode: FilterMatchMode.EQUALS },
    origin: { value: null as string | null, matchMode: FilterMatchMode.CONTAINS },
    destination: { value: null as string | null, matchMode: FilterMatchMode.CONTAINS }
  });

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const onGlobalFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    let _filters = { ...filters };
    _filters['global'].value = value || null;
    setFilters(_filters);
    setGlobalFilterValue(value);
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

  const statusOptions = [
    { label: 'الكل', value: null },
    { label: 'مكتملة', value: 'completed' },
    { label: 'جارية', value: 'in-progress' },
    { label: 'مجدولة', value: 'scheduled' },
    { label: 'متأخرة', value: 'delayed' },
    { label: 'ملغية', value: 'cancelled' }
  ];

  // Template functions
  const idBodyTemplate = (rowData: any) => {
    return (
      <div className="flex items-center gap-2">
        <Badge value="ID" severity="info" />
        <span className="font-mono text-sm text-blue-600">#{rowData.id}</span>
      </div>
    );
  };

  const routeBodyTemplate = (rowData: any) => {
    return (
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1">
          <i className="pi pi-map-marker text-green-500 text-sm"></i>
          <span className="text-sm font-medium">{rowData.origin}</span>
        </div>
        <i className="pi pi-arrow-left text-gray-400 text-xs"></i>
        <div className="flex items-center gap-1">
          <i className="pi pi-flag text-red-500 text-sm"></i>
          <span className="text-sm font-medium">{rowData.destination}</span>
        </div>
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

  const statusBodyTemplate = (rowData: any) => {
    return (
      <Tag 
        value={getStatusLabel(rowData.status)} 
        severity={getStatusSeverity(rowData.status)}
        className="text-xs"
      />
    );
  };

  const cargoBodyTemplate = (rowData: any) => {
    const getCargoIcon = (type: string) => {
      switch (type) {
        case 'electronics': return 'pi-mobile';
        case 'food-products': return 'pi-shopping-bag';
        case 'construction-materials': return 'pi-building';
        case 'vehicles': return 'pi-car';
        default: return 'pi-box';
      }
    };

    return (
      <div className="flex items-center gap-2">
        <i className={`pi ${getCargoIcon(rowData.cargoType)} text-gray-500`}></i>
        <div>
          <p className="text-sm font-medium capitalize">{rowData.cargoType?.replace('-', ' ')}</p>
          <p className="text-xs text-gray-500">{rowData.cargoWeight} طن</p>
        </div>
      </div>
    );
  };

  const priceBodyTemplate = (rowData: any) => {
    return (
      <div className="text-left">
        <span className="font-semibold text-green-600 text-lg">
          {rowData.price?.toLocaleString()}
        </span>
        <span className="text-sm text-gray-500 mr-1">ر.س</span>
      </div>
    );
  };

  const dateBodyTemplate = (rowData: any) => {
    const departureDate = new Date(rowData.scheduledDeparture);
    const arrivalDate = new Date(rowData.estimatedArrival);
    
    return (
      <div className="space-y-1">
        <div className="flex items-center gap-1">
          <i className="pi pi-calendar text-blue-500 text-xs"></i>
          <span className="text-xs text-gray-600">
            {departureDate.toLocaleDateString('ar-SA')}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <i className="pi pi-clock text-orange-500 text-xs"></i>
          <span className="text-xs text-gray-600">
            {arrivalDate.toLocaleDateString('ar-SA')}
          </span>
        </div>
      </div>
    );
  };

  const actionBodyTemplate = (rowData: any) => {
    return (
      <div className="flex gap-1">
        <Button
          icon="pi pi-eye"
          className="p-button-text p-button-sm text-blue-600"
          tooltip="عرض التفاصيل"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-pencil"
          className="p-button-text p-button-sm text-green-600"
          tooltip="تعديل"
          tooltipOptions={{ position: 'top' }}
        />
        <Button
          icon="pi pi-trash"
          className="p-button-text p-button-sm text-red-600"
          tooltip="حذف"
          tooltipOptions={{ position: 'top' }}
        />
      </div>
    );
  };

  const leftToolbarTemplate = () => {
    return (
      <div className="flex gap-2">
        <Button
          label="رحلة جديدة"
          icon="pi pi-plus"
          className="bg-gradient-to-r from-blue-600 to-blue-700 border-0"
          onClick={() => setShowCreateForm(true)}
        />
        <Button
          label="تصدير"
          icon="pi pi-download"
          className="p-button-outlined"
        />
      </div>
    );
  };

  const rightToolbarTemplate = () => {
    return (
      <div className="flex gap-2">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            value={globalFilterValue}
            onChange={onGlobalFilterChange}
            placeholder="البحث في الرحلات..."
            className="w-64"
          />
        </span>
        <Dropdown
          value={filters.status.value}
          options={statusOptions}
          onChange={(e) => {
            let _filters = { ...filters };
            _filters['status'].value = e.value;
            setFilters(_filters);
          }}
          placeholder="تصفية بالحالة"
          className="w-40"
        />
      </div>
    );
  };

  const header = (
    <div className="flex justify-between items-center mb-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">إدارة الرحلات</h2>
        <p className="text-sm text-gray-600">عرض وإدارة جميع رحلات الشاحنات</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <i className="pi pi-info-circle"></i>
          <span>إجمالي الرحلات: {trips.length}</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card className="shadow-sm">
        {header}
        
        <Toolbar 
          left={leftToolbarTemplate} 
          right={rightToolbarTemplate}
          className="mb-4 border-0 bg-gray-50 rounded-lg"
        />

        <DataTable
          value={trips}
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25, 50]}
          className="p-datatable-gridlines"
          emptyMessage="لا توجد رحلات"
          responsiveLayout="scroll"
          stripedRows
          loading={loading}
          filters={filters}
          globalFilterFields={['id', 'origin', 'destination', 'customerName', 'status']}
          header={
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">
                عرض {trips.length} رحلة
              </span>
            </div>
          }
        >
          <Column 
            header="رقم الرحلة" 
            body={idBodyTemplate} 
            style={{ minWidth: '140px' }}
            sortable
            field="id"
          />
          <Column 
            header="المسار" 
            body={routeBodyTemplate} 
            style={{ minWidth: '250px' }}
            sortable
            field="origin"
          />
          <Column 
            header="العميل" 
            body={customerBodyTemplate} 
            style={{ minWidth: '200px' }}
            sortable
            field="customerName"
          />
          <Column 
            header="البضائع" 
            body={cargoBodyTemplate} 
            style={{ minWidth: '180px' }}
            sortable
            field="cargoType"
          />
          <Column 
            header="التواريخ" 
            body={dateBodyTemplate} 
            style={{ minWidth: '150px' }}
            sortable
            field="scheduledDeparture"
          />
          <Column 
            header="الحالة" 
            body={statusBodyTemplate} 
            style={{ minWidth: '120px' }}
            sortable
            field="status"
          />
          <Column 
            header="السعر" 
            body={priceBodyTemplate} 
            style={{ minWidth: '120px' }}
            sortable
            field="price"
          />
          <Column 
            header="الإجراءات" 
            body={actionBodyTemplate} 
            style={{ minWidth: '120px' }}
            frozen
            alignFrozen="left"
          />
        </DataTable>
      </Card>

      <CreateTripForm
        visible={showCreateForm}
        onHide={() => setShowCreateForm(false)}
      />
    </div>
  );
};