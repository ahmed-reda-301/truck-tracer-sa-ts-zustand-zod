import React, { useState } from 'react';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { InputSwitch } from 'primereact/inputswitch';
import { Sidebar } from 'primereact/sidebar';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Tag } from 'primereact/tag';
import { Avatar } from 'primereact/avatar';
import { TruckMap } from './TruckMap';
import { useTripSelectors } from '../../store/tripStore';
import { Trip, getTripStatusSeverity } from '../../types/trip';

export const EnhancedMapPage: React.FC = () => {
  const trips = useTripSelectors.trips();
  const activeTrips = useTripSelectors.activeTrips();
  const [selectedTrip, setSelectedTrip] = useState<Trip | null>(null);
  const [showAllTrips, setShowAllTrips] = useState(true);
  const [showTripList, setShowTripList] = useState(false);
  const [mapType, setMapType] = useState('roadmap');
  const [showTraffic, setShowTraffic] = useState(false);

  const mapTypeOptions = [
    { label: 'خريطة الطرق', value: 'roadmap' },
    { label: 'القمر الصناعي', value: 'satellite' },
    { label: 'مختلطة', value: 'hybrid' },
    { label: 'التضاريس', value: 'terrain' }
  ];

  const statusBodyTemplate = (rowData: Trip) => (
    <Tag
      value={rowData.status.replace('-', ' ').toUpperCase()}
      severity={getTripStatusSeverity(rowData.status)}
      className="text-xs"
    />
  );

  const customerBodyTemplate = (rowData: Trip) => (
    <div className="flex items-center gap-2">
      <Avatar
        label={rowData.customerName?.charAt(0).toUpperCase()}
        className="bg-blue-100 text-blue-700 w-8 h-8 text-sm"
      />
      <span className="text-sm">{rowData.customerName}</span>
    </div>
  );

  const routeBodyTemplate = (rowData: Trip) => (
    <div className="space-y-1">
      <div className="flex items-center gap-1">
        <i className="pi pi-map-marker text-green-500 text-xs"></i>
        <span className="text-xs">{rowData.origin}</span>
      </div>
      <div className="flex items-center gap-1">
        <i className="pi pi-flag text-red-500 text-xs"></i>
        <span className="text-xs">{rowData.destination}</span>
      </div>
    </div>
  );

  const actionBodyTemplate = (rowData: Trip) => (
    <div className="flex gap-1">
      <Button
        icon="pi pi-eye"
        className="p-button-text p-button-sm"
        tooltip="عرض على الخريطة"
        onClick={() => {
          setSelectedTrip(rowData);
          setShowTripList(false);
        }}
      />
      <Button
        icon="pi pi-directions"
        className="p-button-text p-button-sm"
        tooltip="عرض المسار"
      />
    </div>
  );

  const mapControls = (
    <div className="absolute top-4 left-4 z-10 space-y-3">
      {/* Map Controls Card */}
      <Card className="shadow-lg">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              نوع الخريطة
            </label>
            <Dropdown
              value={mapType}
              options={mapTypeOptions}
              onChange={(e) => setMapType(e.value)}
              className="w-full"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              عرض جميع الرحلات
            </label>
            <InputSwitch
              checked={showAllTrips}
              onChange={(e) => setShowAllTrips(e.value)}
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700">
              عرض حركة المرور
            </label>
            <InputSwitch
              checked={showTraffic}
              onChange={(e) => setShowTraffic(e.value)}
            />
          </div>

          <Button
            label="قائمة الرحلات"
            icon="pi pi-list"
            className="w-full p-button-outlined"
            onClick={() => setShowTripList(true)}
          />

          {selectedTrip && (
            <Button
              label="إلغاء التحديد"
              icon="pi pi-times"
              className="w-full p-button-outlined p-button-secondary"
              onClick={() => setSelectedTrip(null)}
            />
          )}
        </div>
      </Card>

      {/* Trip Info Card */}
      {selectedTrip && (
        <Card className="shadow-lg">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Avatar
                label={selectedTrip.customerName?.charAt(0).toUpperCase()}
                className="bg-blue-100 text-blue-700"
              />
              <div>
                <h4 className="font-semibold text-gray-900">
                  رحلة #{selectedTrip.id.slice(-8)}
                </h4>
                <p className="text-sm text-gray-600">{selectedTrip.customerName}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <i className="pi pi-map-marker text-green-500"></i>
                <span className="text-sm">من: {selectedTrip.origin}</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="pi pi-flag text-red-500"></i>
                <span className="text-sm">إلى: {selectedTrip.destination}</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="pi pi-box text-gray-500"></i>
                <span className="text-sm">البضاعة: {selectedTrip.cargoType}</span>
              </div>
            </div>

            <Tag
              value={selectedTrip.status.replace('-', ' ').toUpperCase()}
              severity={getTripStatusSeverity(selectedTrip.status)}
              className="w-full text-center"
            />
          </div>
        </Card>
      )}
    </div>
  );

  return (
    <div className="relative h-full">
      {/* Map Container */}
      <div className="h-full">
        <TruckMap
          selectedTrip={selectedTrip}
          showAllTrips={showAllTrips}
          height="calc(100vh - 120px)"
        />
      </div>

      {/* Map Controls */}
      {mapControls}

      {/* Trip List Sidebar */}
      <Sidebar
        visible={showTripList}
        onHide={() => setShowTripList(false)}
        position="left"
        className="w-96"
      >
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">قائمة الرحلات</h3>
            <Button
              icon="pi pi-times"
              className="p-button-text p-button-rounded"
              onClick={() => setShowTripList(false)}
            />
          </div>

          <DataTable
            value={showAllTrips ? trips : activeTrips}
            scrollable
            scrollHeight="calc(100vh - 200px)"
            className="p-datatable-sm"
            emptyMessage="لا توجد رحلات"
          >
            <Column
              header="العميل"
              body={customerBodyTemplate}
              style={{ width: '120px' }}
            />
            <Column
              header="المسار"
              body={routeBodyTemplate}
              style={{ width: '120px' }}
            />
            <Column
              header="الحالة"
              body={statusBodyTemplate}
              style={{ width: '100px' }}
            />
            <Column
              header="إجراءات"
              body={actionBodyTemplate}
              style={{ width: '80px' }}
            />
          </DataTable>
        </div>
      </Sidebar>
    </div>
  );
};