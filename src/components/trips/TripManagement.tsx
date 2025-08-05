import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Tag, Input, Select, Card, Typography, Modal, message } from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EyeOutlined, 
  EditOutlined, 
  DeleteOutlined,
  ExportOutlined
} from '@ant-design/icons';
import { useTripSelectors, useTripActions } from '../../store/tripStore';
import { CreateTripForm } from './CreateTripForm';
import { Trip, TRIP_STATUSES } from '../../types/trip';

const { Title } = Typography;
const { Option } = Select;

export const TripManagement: React.FC = () => {
  const trips = useTripSelectors.trips();
  const loading = useTripSelectors.loading();
  const { fetchTrips, deleteTrip, updateTripStatus } = useTripActions();
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: 'Are you sure you want to delete this trip?',
      content: 'This action cannot be undone.',
      okText: 'Yes, Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await deleteTrip(id);
          message.success('Trip deleted successfully');
        } catch (error) {
          message.error('Failed to delete trip');
        }
      },
    });
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateTripStatus(id, newStatus as Trip['status']);
      message.success('Trip status updated successfully');
    } catch (error) {
      message.error('Failed to update trip status');
    }
  };

  const columns = [
    {
      title: 'Trip ID',
      dataIndex: 'id',
      key: 'id',
      render: (id: string) => `#${id.slice(-8)}`,
      sorter: true,
    },
    {
      title: 'Customer',
      dataIndex: 'customerName',
      key: 'customerName',
      sorter: true,
      filteredValue: searchText ? [searchText] : null,
      onFilter: (value: any, record: any) =>
        record.customerName.toLowerCase().includes(value.toLowerCase()),
    },
    {
      title: 'Route',
      key: 'route',
      render: (record: any) => (
        <span>
          <strong>{record.origin}</strong> → <strong>{record.destination}</strong>
        </span>
      ),
    },
    {
      title: 'Cargo',
      key: 'cargo',
      render: (record: any) => (
        <div>
          <div>{record.cargoType}</div>
          <small style={{ color: '#666' }}>{record.cargoWeight} tons</small>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string, record: any) => (
        <Select
          value={status}
          style={{ width: 120 }}
          size="small"
          onChange={(newStatus: string) => handleStatusChange(record.id, newStatus)}
        >
          {TRIP_STATUSES.map(s => (
            <Option key={s} value={s}>
              <Tag color={
                s === 'completed' ? 'green' : 
                s === 'in-progress' ? 'blue' : 
                s === 'scheduled' ? 'orange' : 'red'
              }>
                {s.toUpperCase()}
              </Tag>
            </Option>
          ))}
        </Select>
      ),
      filters: TRIP_STATUSES.map(status => ({
        text: status.toUpperCase(),
        value: status,
      })),
      onFilter: (value: any, record: any) => record.status === value,
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `$${price?.toLocaleString()}`,
      sorter: (a: any, b: any) => a.price - b.price,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: any) => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} size="small" />
          <Button type="text" icon={<EditOutlined />} size="small" />
          <Button 
            type="text" 
            icon={<DeleteOutlined />} 
            size="small" 
            danger
            onClick={() => handleDelete(record.id)}
          />
        </Space>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys,
  };

  const filteredTrips = trips.filter(trip => {
    const matchesSearch = !searchText || 
      trip.customerName.toLowerCase().includes(searchText.toLowerCase()) ||
      trip.origin.toLowerCase().includes(searchText.toLowerCase()) ||
      trip.destination.toLowerCase().includes(searchText.toLowerCase());
    
    const matchesStatus = !statusFilter || trip.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>Trip Management</Title>
            <p style={{ margin: 0, color: '#666' }}>Manage and track all truck trips</p>
          </div>
          <Space>
            <Input
              placeholder="Search trips..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 200 }}
            />
            <Select
              placeholder="Filter by status"
              value={statusFilter}
              onChange={setStatusFilter}
              style={{ width: 150 }}
              allowClear
            >
              {TRIP_STATUSES.map(status => (
                <Option key={status} value={status}>
                  {status.toUpperCase()}
                </Option>
              ))}
            </Select>
            <Button icon={<ExportOutlined />}>Export</Button>
            <Button 
              type="primary" 
              icon={<PlusOutlined />}
              onClick={() => setShowCreateForm(true)}
            >
              New Trip
            </Button>
          </Space>
        </div>

        {selectedRowKeys.length > 0 && (
          <div style={{ marginBottom: 16, padding: 8, background: '#f0f2f5', borderRadius: 4 }}>
            <Space>
              <span>{selectedRowKeys.length} trips selected</span>
              <Button size="small" danger>Delete Selected</Button>
              <Button size="small">Export Selected</Button>
            </Space>
          </div>
        )}

        <Table
          columns={columns}
          dataSource={filteredTrips}
          loading={loading}
          rowSelection={rowSelection}
          rowKey="id"
          pagination={{
            total: filteredTrips.length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} of ${total} trips`,
          }}
          scroll={{ x: 800 }}
        />
      </Card>

      <CreateTripForm
        visible={showCreateForm}
        onHide={() => setShowCreateForm(false)}
        onSuccess={() => {
          setShowCreateForm(false);
          fetchTrips();
          message.success('Trip created successfully');
        }}
      />
    </div>
  );
};