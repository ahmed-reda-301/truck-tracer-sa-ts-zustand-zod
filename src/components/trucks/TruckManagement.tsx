import React, { useState } from 'react';
import { Table, Button, Space, Tag, Input, Card, Typography, Row, Col, Statistic, Progress } from 'antd';
import { 
  PlusOutlined, 
  SearchOutlined, 
  EyeOutlined, 
  EditOutlined, 
  EnvironmentOutlined,
  TruckOutlined,
  CheckCircleOutlined,
  ToolOutlined,
  StopOutlined
} from '@ant-design/icons';

const { Title } = Typography;

interface Truck {
  id: string;
  plateNumber: string;
  model: string;
  year: number;
  capacity: number;
  status: 'available' | 'in-use' | 'maintenance' | 'out-of-service';
  driver?: string;
  location: string;
  fuelLevel: number;
  mileage: number;
}

export const TruckManagement: React.FC = () => {
  const [searchText, setSearchText] = useState('');

  // Mock data
  const trucks: Truck[] = [
    {
      id: '1',
      plateNumber: 'ABC 1234',
      model: 'Mercedes Actros',
      year: 2020,
      capacity: 25,
      status: 'in-use',
      driver: 'Ahmed Mohammed',
      location: 'Riyadh',
      fuelLevel: 75,
      mileage: 45000,
    },
    {
      id: '2',
      plateNumber: 'DEF 5678',
      model: 'Volvo FH',
      year: 2019,
      capacity: 30,
      status: 'available',
      location: 'Jeddah',
      fuelLevel: 90,
      mileage: 62000,
    },
    {
      id: '3',
      plateNumber: 'GHI 9012',
      model: 'Scania R-Series',
      year: 2021,
      capacity: 28,
      status: 'maintenance',
      location: 'Dammam',
      fuelLevel: 45,
      mileage: 15000,
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'green';
      case 'in-use': return 'blue';
      case 'maintenance': return 'orange';
      case 'out-of-service': return 'red';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'available': return 'Available';
      case 'in-use': return 'In Use';
      case 'maintenance': return 'Maintenance';
      case 'out-of-service': return 'Out of Service';
      default: return status;
    }
  };

  const columns = [
    {
      title: 'Plate Number',
      dataIndex: 'plateNumber',
      key: 'plateNumber',
      render: (plateNumber: string) => (
        <strong style={{ fontFamily: 'monospace' }}>{plateNumber}</strong>
      ),
    },
    {
      title: 'Truck Details',
      key: 'details',
      render: (record: Truck) => (
        <div>
          <div style={{ fontWeight: 500 }}>{record.model}</div>
          <small style={{ color: '#666' }}>{record.year} • {record.capacity} tons</small>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
      filters: [
        { text: 'Available', value: 'available' },
        { text: 'In Use', value: 'in-use' },
        { text: 'Maintenance', value: 'maintenance' },
        { text: 'Out of Service', value: 'out-of-service' },
      ],
      onFilter: (value: any, record: Truck) => record.status === value,
    },
    {
      title: 'Driver',
      dataIndex: 'driver',
      key: 'driver',
      render: (driver: string) => driver || <span style={{ color: '#ccc' }}>Not Assigned</span>,
    },
    {
      title: 'Location',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: 'Fuel Level',
      dataIndex: 'fuelLevel',
      key: 'fuelLevel',
      render: (fuelLevel: number) => (
        <div style={{ width: 80 }}>
          <Progress 
            percent={fuelLevel} 
            size="small" 
            strokeColor={fuelLevel > 50 ? '#52c41a' : fuelLevel > 25 ? '#faad14' : '#ff4d4f'}
          />
        </div>
      ),
    },
    {
      title: 'Mileage',
      dataIndex: 'mileage',
      key: 'mileage',
      render: (mileage: number) => `${mileage.toLocaleString()} km`,
      sorter: (a: Truck, b: Truck) => a.mileage - b.mileage,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: () => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} size="small" />
          <Button type="text" icon={<EditOutlined />} size="small" />
          <Button type="text" icon={<EnvironmentOutlined />} size="small" />
        </Space>
      ),
    },
  ];

  const filteredTrucks = trucks.filter(truck =>
    truck.plateNumber.toLowerCase().includes(searchText.toLowerCase()) ||
    truck.model.toLowerCase().includes(searchText.toLowerCase()) ||
    truck.location.toLowerCase().includes(searchText.toLowerCase())
  );

  const statsData = [
    {
      title: 'Total Trucks',
      value: trucks.length,
      icon: <TruckOutlined />,
      color: '#1890ff'
    },
    {
      title: 'Available',
      value: trucks.filter(t => t.status === 'available').length,
      icon: <CheckCircleOutlined />,
      color: '#52c41a'
    },
    {
      title: 'In Use',
      value: trucks.filter(t => t.status === 'in-use').length,
      icon: <TruckOutlined />,
      color: '#722ed1'
    },
    {
      title: 'Maintenance',
      value: trucks.filter(t => t.status === 'maintenance').length,
      icon: <ToolOutlined />,
      color: '#fa8c16'
    }
  ];

  return (
    <div>
      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {statsData.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={React.cloneElement(stat.icon, { style: { color: stat.color } })}
                valueStyle={{ color: stat.color }}
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* Main Table */}
      <Card>
        <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <Title level={3} style={{ margin: 0 }}>Truck Management</Title>
            <p style={{ margin: 0, color: '#666' }}>Manage fleet trucks and monitor their status</p>
          </div>
          <Space>
            <Input
              placeholder="Search trucks..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 200 }}
            />
            <Button type="primary" icon={<PlusOutlined />}>
              Add Truck
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={filteredTrucks}
          rowKey="id"
          pagination={{
            total: filteredTrucks.length,
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => 
              `${range[0]}-${range[1]} of ${total} trucks`,
          }}
          scroll={{ x: 800 }}
        />
      </Card>
    </div>
  );
};