import React from 'react';
import { Card, Typography, Button, Space } from 'antd';
import { UserOutlined, PlusOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export const CustomerManagement: React.FC = () => {
  return (
    <Card>
      <div style={{ textAlign: 'center', padding: '40px 20px' }}>
        <UserOutlined style={{ fontSize: 64, color: '#1890ff', marginBottom: 16 }} />
        <Title level={2}>Customer Management</Title>
        <Paragraph type="secondary">
          Manage customer information, track their orders, and maintain relationships.
        </Paragraph>
        <Space>
          <Button type="primary" icon={<PlusOutlined />}>
            Add Customer
          </Button>
          <Button>View All Customers</Button>
        </Space>
      </div>
    </Card>
  );
};