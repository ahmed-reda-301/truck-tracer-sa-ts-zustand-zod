import React from 'react';
import { Card, Typography, Button, Space } from 'antd';
import { TeamOutlined, PlusOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export const DriverManagement: React.FC = () => {
  return (
    <Card>
      <div style={{ textAlign: 'center', padding: '40px 20px' }}>
        <TeamOutlined style={{ fontSize: 64, color: '#1890ff', marginBottom: 16 }} />
        <Title level={2}>Driver Management</Title>
        <Paragraph type="secondary">
          Manage drivers, track their performance, and assign them to trucks and trips.
        </Paragraph>
        <Space>
          <Button type="primary" icon={<PlusOutlined />}>
            Add Driver
          </Button>
          <Button>View All Drivers</Button>
        </Space>
      </div>
    </Card>
  );
};