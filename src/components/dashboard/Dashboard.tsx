import React, { useEffect } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Button, Space, Typography, Progress } from 'antd';
import { 
  TruckOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  DollarOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  EyeOutlined,
  EditOutlined
} from '@ant-design/icons';
import { useTripSelectors, useTripActions } from '../../store/tripStore';
import { useAuthSelectors } from '../../store/authStore';
import { getTripStatusSeverity } from '../../types/trip';

const { Title, Text } = Typography;

export const Dashboard: React.FC = () => {
  const trips = useTripSelectors.trips();
  const activeTripCount = useTripSelectors.activeTripCount();
  const completedTripCount = useTripSelectors.completedTripCount();
  const scheduledTripCount = useTripSelectors.scheduledTripCount();
  const totalRevenue = useTripSelectors.totalRevenue();
  const loading = useTripSelectors.loading();
  const user = useAuthSelectors.user();
  const { fetchTrips } = useTripActions();

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  // Recent trips (last 5)
  const recentTrips = trips.slice(0, 5);

  const columns = [
    {
      title: 'Trip ID',
      dataIndex: 'id',
      key: 'id',
      render: (id: string) => `#${id.slice(-8)}`,
    },
    {
      title: 'Customer',
      dataIndex: 'customerName',
      key: 'customerName',
    },
    {
      title: 'Route',
      key: 'route',
      render: (record: any) => `${record.origin} → ${record.destination}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const color = status === 'completed' ? 'green' : 
                     status === 'in-progress' ? 'blue' : 
                     status === 'scheduled' ? 'orange' : 'red';
        return <Tag color={color}>{status.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Price',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => `$${price?.toLocaleString()}`,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: () => (
        <Space>
          <Button type="text" icon={<EyeOutlined />} size="small" />
          <Button type="text" icon={<EditOutlined />} size="small" />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2}>Welcome back, {user?.name}!</Title>
        <Text type="secondary">Here's what's happening with your fleet today.</Text>
      </div>

      {/* Statistics Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Trips"
              value={trips.length}
              prefix={<TruckOutlined />}
              valueStyle={{ color: '#1890ff' }}
              suffix={
                <span style={{ fontSize: 14 }}>
                  <ArrowUpOutlined style={{ color: '#3f8600' }} /> 12%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Active Trips"
              value={activeTripCount}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
              suffix={
                <span style={{ fontSize: 14 }}>
                  <ArrowUpOutlined style={{ color: '#3f8600' }} /> 8%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Completed"
              value={completedTripCount}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#722ed1' }}
              suffix={
                <span style={{ fontSize: 14 }}>
                  <ArrowUpOutlined style={{ color: '#3f8600' }} /> 15%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Revenue"
              value={totalRevenue}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#fa8c16' }}
              suffix={
                <span style={{ fontSize: 14 }}>
                  <ArrowUpOutlined style={{ color: '#3f8600' }} /> 23%
                </span>
              }
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* Recent Trips Table */}
        <Col xs={24} lg={16}>
          <Card 
            title="Recent Trips" 
            extra={
              <Button type="primary" onClick={() => fetchTrips()} loading={loading}>
                Refresh
              </Button>
            }
          >
            <Table
              columns={columns}
              dataSource={recentTrips}
              loading={loading}
              pagination={false}
              size="small"
              rowKey="id"
            />
          </Card>
        </Col>

        {/* Quick Actions & System Status */}
        <Col xs={24} lg={8}>
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            {/* Quick Actions */}
            <Card title="Quick Actions" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                <Button type="primary" block icon={<TruckOutlined />}>
                  New Trip
                </Button>
                <Button block>View Map</Button>
                <Button block>Generate Report</Button>
              </Space>
            </Card>

            {/* System Status */}
            <Card title="System Status" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                  <Text>Server Usage</Text>
                  <Progress percent={78} size="small" />
                </div>
                <div>
                  <Text>Database</Text>
                  <Progress percent={45} size="small" />
                </div>
                <div>
                  <Text>Storage</Text>
                  <Progress percent={62} size="small" />
                </div>
              </Space>
            </Card>

            {/* Alerts */}
            <Card title="Recent Alerts" size="small">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div style={{ padding: '8px', background: '#fff7e6', borderRadius: '4px', border: '1px solid #ffd591' }}>
                  <Text strong style={{ color: '#d46b08' }}>Delayed Trip</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Trip #TR001 is 2 hours behind schedule
                  </Text>
                </div>
                <div style={{ padding: '8px', background: '#f6ffed', borderRadius: '4px', border: '1px solid #b7eb8f' }}>
                  <Text strong style={{ color: '#389e0d' }}>Trip Completed</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Cargo delivered successfully
                  </Text>
                </div>
              </Space>
            </Card>
          </Space>
        </Col>
      </Row>
    </div>
  );
};