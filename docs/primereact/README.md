# PrimeReact Documentation & Usage Guide

## Overview
PrimeReact is a comprehensive UI component library for React applications. This guide covers the components used in our Truck Tracer application.

## Installation
```bash
npm install primereact primeicons primeflex
```

## Theme Setup
```tsx
// In your main index.tsx or App.tsx
import 'primereact/resources/themes/lara-light-blue/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
```

## Core Components Used

### 1. DataTable
Advanced data table with sorting, filtering, pagination, and selection.

```tsx
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';

const TripsTable = () => {
  const [trips, setTrips] = useState([]);
  
  return (
    <DataTable 
      value={trips}
      paginator
      rows={10}
      responsiveLayout="scroll"
      stripedRows
      loading={loading}
      emptyMessage="No trips found"
    >
      <Column field="id" header="Trip ID" sortable />
      <Column field="origin" header="Origin" sortable />
      <Column field="destination" header="Destination" sortable />
      <Column field="status" header="Status" body={statusTemplate} />
    </DataTable>
  );
};
```

### 2. Card
Container component for grouping content.

```tsx
import { Card } from 'primereact/card';

const StatsCard = () => {
  const header = (
    <div className="flex justify-between items-center">
      <h3>Statistics</h3>
      <Button icon="pi pi-refresh" />
    </div>
  );

  return (
    <Card header={header} className="shadow-lg">
      <p>Card content goes here</p>
    </Card>
  );
};
```

### 3. Button
Versatile button component with multiple variants.

```tsx
import { Button } from 'primereact/button';

// Basic button
<Button label="Click Me" />

// Icon button
<Button icon="pi pi-check" />

// Outlined button
<Button label="Outlined" className="p-button-outlined" />

// Loading state
<Button label="Loading..." loading={isLoading} />
```

### 4. Dialog
Modal dialog component.

```tsx
import { Dialog } from 'primereact/dialog';

const CreateTripDialog = ({ visible, onHide }) => {
  const footer = (
    <div>
      <Button label="Cancel" className="p-button-text" onClick={onHide} />
      <Button label="Save" onClick={handleSave} />
    </div>
  );

  return (
    <Dialog
      header="Create New Trip"
      visible={visible}
      onHide={onHide}
      footer={footer}
      style={{ width: '50vw' }}
      modal
    >
      <p>Dialog content</p>
    </Dialog>
  );
};
```

### 5. Form Components

#### InputText
```tsx
import { InputText } from 'primereact/inputtext';

<InputText 
  value={value}
  onChange={(e) => setValue(e.target.value)}
  placeholder="Enter text"
  className={errors.field ? 'p-invalid' : ''}
/>
```

#### Dropdown
```tsx
import { Dropdown } from 'primereact/dropdown';

const cities = [
  { label: 'New York', value: 'NY' },
  { label: 'London', value: 'LN' }
];

<Dropdown
  value={selectedCity}
  options={cities}
  onChange={(e) => setSelectedCity(e.value)}
  placeholder="Select a City"
/>
```

#### Calendar
```tsx
import { Calendar } from 'primereact/calendar';

<Calendar
  value={date}
  onChange={(e) => setDate(e.value)}
  showTime
  hourFormat="24"
  placeholder="Select date and time"
/>
```

### 6. Toast Notifications
```tsx
import { Toast } from 'primereact/toast';
import { useRef } from 'react';

const MyComponent = () => {
  const toast = useRef(null);

  const showSuccess = () => {
    toast.current.show({
      severity: 'success',
      summary: 'Success',
      detail: 'Operation completed successfully',
      life: 3000
    });
  };

  return (
    <>
      <Toast ref={toast} />
      <Button label="Show Toast" onClick={showSuccess} />
    </>
  );
};
```

### 7. Tag
Display status or category labels.

```tsx
import { Tag } from 'primereact/tag';

const StatusTag = ({ status }) => {
  const getSeverity = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'in-progress': return 'info';
      case 'cancelled': return 'danger';
      default: return 'warning';
    }
  };

  return (
    <Tag 
      value={status} 
      severity={getSeverity(status)}
      className="text-sm"
    />
  );
};
```

### 8. Chart
Data visualization components.

```tsx
import { Chart } from 'primereact/chart';

const RevenueChart = () => {
  const data = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [{
      label: 'Revenue',
      data: [65, 59, 80, 81, 56],
      backgroundColor: 'rgba(54, 162, 235, 0.2)',
      borderColor: 'rgba(54, 162, 235, 1)',
      borderWidth: 1
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false
  };

  return (
    <Chart 
      type="line" 
      data={data} 
      options={options} 
      style={{ height: '300px' }}
    />
  );
};
```

## Styling and Theming

### CSS Variables
PrimeReact uses CSS variables for theming:

```css
:root {
  --primary-color: #3B82F6;
  --primary-color-text: #ffffff;
  --surface-0: #ffffff;
  --surface-50: #f8fafc;
  --surface-100: #f1f5f9;
}
```

### Custom Styling
```css
/* Custom button styles */
.p-button.custom-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
}

/* Custom card styles */
.p-card.stats-card {
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

/* Custom datatable styles */
.p-datatable .p-datatable-thead > tr > th {
  background: #f8fafc;
  font-weight: 600;
}
```

## Best Practices

### 1. Component Organization
```tsx
// Group related imports
import { 
  DataTable, 
  Column, 
  Button, 
  Dialog 
} from 'primereact';

// Use consistent naming
const TripManagementTable = () => {
  // Component logic
};
```

### 2. Error Handling
```tsx
const FormField = ({ field, errors }) => (
  <div className="field">
    <label htmlFor={field.name}>{field.label}</label>
    <InputText
      id={field.name}
      {...field}
      className={errors[field.name] ? 'p-invalid' : ''}
    />
    {errors[field.name] && (
      <small className="p-error">{errors[field.name].message}</small>
    )}
  </div>
);
```

### 3. Loading States
```tsx
const DataComponent = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState([]);

  return (
    <DataTable
      value={data}
      loading={loading}
      emptyMessage="No data available"
    >
      {/* columns */}
    </DataTable>
  );
};
```

### 4. Responsive Design
```tsx
// Use PrimeFlex classes
<div className="grid">
  <div className="col-12 md:col-6 lg:col-4">
    <Card>Content</Card>
  </div>
</div>

// Or custom responsive classes
<DataTable
  responsiveLayout="scroll"
  breakpoint="960px"
>
  {/* columns */}
</DataTable>
```

## Common Patterns

### 1. CRUD Operations
```tsx
const TripManager = () => {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [dialogVisible, setDialogVisible] = useState(false);

  const actionTemplate = (rowData) => (
    <div className="flex gap-2">
      <Button
        icon="pi pi-pencil"
        className="p-button-rounded p-button-text"
        onClick={() => editTrip(rowData)}
      />
      <Button
        icon="pi pi-trash"
        className="p-button-rounded p-button-text p-button-danger"
        onClick={() => deleteTrip(rowData)}
      />
    </div>
  );

  return (
    <>
      <DataTable value={trips}>
        <Column field="id" header="ID" />
        <Column body={actionTemplate} header="Actions" />
      </DataTable>
      
      <Dialog
        visible={dialogVisible}
        onHide={() => setDialogVisible(false)}
      >
        {/* Form content */}
      </Dialog>
    </>
  );
};
```

### 2. Filtering and Search
```tsx
const FilterableTable = () => {
  const [globalFilter, setGlobalFilter] = useState('');
  const [filters, setFilters] = useState({});

  const header = (
    <div className="flex justify-between">
      <h3>Trips</h3>
      <span className="p-input-icon-left">
        <i className="pi pi-search" />
        <InputText
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Global Search"
        />
      </span>
    </div>
  );

  return (
    <DataTable
      value={trips}
      filters={filters}
      globalFilter={globalFilter}
      header={header}
    >
      {/* columns */}
    </DataTable>
  );
};
```

## Performance Tips

1. **Use lazy loading for large datasets**
2. **Implement virtual scrolling for huge lists**
3. **Memoize expensive calculations**
4. **Use skeleton loading for better UX**

```tsx
import { Skeleton } from 'primereact/skeleton';

const LoadingCard = () => (
  <Card>
    <Skeleton width="100%" height="2rem" className="mb-2" />
    <Skeleton width="75%" height="1rem" />
  </Card>
);
```