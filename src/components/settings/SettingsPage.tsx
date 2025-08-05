import React from 'react';
import { Card, Typography, Button, Space } from 'antd';
import { SettingOutlined, UserOutlined, SecurityScanOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export const SettingsPage: React.FC = () => {
  return (
    <Card>
      <div style={{ textAlign: 'center', padding: '40px 20px' }}>
        <SettingOutlined style={{ fontSize: 64, color: '#1890ff', marginBottom: 16 }} />
        <Title level={2}>System Settings</Title>
        <Paragraph type="secondary">
          Configure system preferences, user permissions, and application settings.
        </Paragraph>
        <Space>
          <Button type="primary" icon={<UserOutlined />}>
            User Management
          </Button>
          <Button icon={<SecurityScanOutlined />}>
            Security Settings
          </Button>
        </Space>
      </div>
    </Card>
  );
};