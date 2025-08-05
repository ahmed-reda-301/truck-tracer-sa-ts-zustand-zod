import React, { useEffect, useState } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { Card } from 'primereact/card';
import { Dropdown } from 'primereact/dropdown';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Toast } from 'primereact/toast';
import { useTripSelectors, useTripActions } from '../../store/tripStore';
import { Trip, TripStatus } from '../../types/trip';

interface TripListProps {
  onCreateTrip: () => void;
}

export const TripList: React.FC<TripListProps> = ({ onCreateTrip }) => {
  const trips = useTripSelectors.trips();
  const loading = useTripSelectors.loading();
  const error = useTripSelectors.error();
  
  const { 
    fetchTrips, 
    updateTripStatus, 
    deleteTrip,
    clearError 
  } = useTripActions();
  
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  useEffect(() => {
    if (error) {
      toast?.show({
        severity: 'error',
        summary: 'Error',
        detail: error,
        life: 3000
      });
      clearError();
    }
  }, [error, toast, clearError]);

  const getStatusSeverity = (status: TripStatus): "success" | "info" | "warning" | "danger" => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'info';
      case 'scheduled': return 'warning';
      case 'delayed': return 'warning';
      case 'cancelled': return 'danger';
      default: return 'info';
    }
  };

  const statusBodyTemplate = (rowData: Trip) => {
    return (
      <Tag 
        value={rowData.status} 
        severity={getStatusSeverity(rowData.status)}
        className="capitalize"
      />
    );
  };

  const truckBodyTemplate = (rowData: Trip) => {
    // For now, just display the truck ID since we don't have truck data
    return `Truck ${rowData.truckId.slice(-8)}`;
  };

  const priceBodyTemplate = (rowData: Trip) => {
    return `${rowData.price.toLocaleString()} SAR`;
  };

  const weightBodyTemplate = (rowData: Trip) => {
    return `${rowData.cargoWeight} tons`;
  };

  const dateBodyTemplate = (rowData: Trip, field: 'scheduledDeparture' | 'estimatedArrival') => {
    return new Date(rowData[field]).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const statusOptions = [
    { label: 'Scheduled', value: 'scheduled' },
    { label: 'In Progress', value: 'in-progress' },
    { label: 'Completed', value: 'completed' },
    { label: 'Delayed', value: 'delayed' },
    { label: 'Cancelled', value: 'cancelled' },
  ];

  const statusEditTemplate = (rowData: Trip) => {
    return (
      <Dropdown
        value={rowData.status}
        options={statusOptions}
        onChange={(e) => handleStatusChange(rowData.id, e.value)}
        placeholder="Select Status"
        className="w-full"
      />
    );
  };

  const handleStatusChange = async (tripId: string, newStatus: TripStatus) => {
    try {
      await updateTripStatus(tripId, newStatus);
      toast?.show({
        severity: 'success',
        summary: 'Success',
        detail: 'Trip status updated successfully',
        life: 3000
      });
    } catch (error) {
      toast?.show({
        severity: 'error',
        summary: 'Error',
        detail: 'Failed to update trip status',
        life: 3000
      });
    }
  };

  const handleDeleteTrip = (tripId: string) => {
    confirmDialog({
      message: 'Are you sure you want to delete this trip?',
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        try {
          await deleteTrip(tripId);
          toast?.show({
            severity: 'success',
            summary: 'Success',
            detail: 'Trip deleted successfully',
            life: 3000
          });
        } catch (error) {
          toast?.show({
            severity: 'error',
            summary: 'Error',
            detail: 'Failed to delete trip',
            life: 3000
          });
        }
      }
    });
  };

  const actionBodyTemplate = (rowData: Trip) => {
    return (
      <div className="flex gap-2">
        <Button
          icon="pi pi-trash"
          className="p-button-rounded p-button-danger p-button-text"
          onClick={() => handleDeleteTrip(rowData.id)}
          tooltip="Delete Trip"
        />
      </div>
    );
  };

  const cardHeader = (
    <div className="flex justify-between items-center">
      <h2 className="text-xl font-bold">Trip Management</h2>
      <Button
        label="Create New Trip"
        icon="pi pi-plus"
        onClick={onCreateTrip}
        className="p-button-success"
      />
    </div>
  );

  return (
    <>
      <Toast ref={(el) => setToast(el)} />
      <ConfirmDialog />
      
      <Card header={cardHeader} className="m-4">
        <DataTable
          value={trips}
          loading={loading}
          paginator
          rows={10}
          rowsPerPageOptions={[5, 10, 25]}
          className="p-datatable-gridlines"
          emptyMessage="No trips found"
          responsiveLayout="scroll"
        >
          <Column 
            field="id" 
            header="Trip ID" 
            sortable 
            style={{ minWidth: '100px' }}
          />
          
          <Column 
            header="Truck" 
            body={truckBodyTemplate}
            sortable
            style={{ minWidth: '120px' }}
          />
          
          <Column 
            field="origin" 
            header="Origin" 
            sortable
            style={{ minWidth: '120px' }}
          />
          
          <Column 
            field="destination" 
            header="Destination" 
            sortable
            style={{ minWidth: '120px' }}
          />
          
          <Column 
            field="cargoType" 
            header="Cargo Type" 
            sortable
            className="capitalize"
            style={{ minWidth: '140px' }}
          />
          
          <Column 
            header="Weight" 
            body={weightBodyTemplate}
            sortable
            style={{ minWidth: '100px' }}
          />
          
          <Column 
            header="Departure" 
            body={(rowData) => dateBodyTemplate(rowData, 'scheduledDeparture')}
            sortable
            style={{ minWidth: '160px' }}
          />
          
          <Column 
            header="Arrival" 
            body={(rowData) => dateBodyTemplate(rowData, 'estimatedArrival')}
            sortable
            style={{ minWidth: '160px' }}
          />
          
          <Column 
            header="Status" 
            body={statusEditTemplate}
            style={{ minWidth: '150px' }}
          />
          
          <Column 
            field="customerName" 
            header="Customer" 
            sortable
            style={{ minWidth: '150px' }}
          />
          
          <Column 
            header="Price" 
            body={priceBodyTemplate}
            sortable
            style={{ minWidth: '120px' }}
          />
          
          <Column 
            header="Actions" 
            body={actionBodyTemplate}
            style={{ minWidth: '100px' }}
          />
        </DataTable>
      </Card>
    </>
  );
};