import React from 'react';
import { Card, Typography, Button, Space } from 'antd';
import { FileTextOutlined, DownloadOutlined, BarChartOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;

export const ReportsPage: React.FC = () => {
  return (
    <Card>
      <div style={{ textAlign: 'center', padding: '40px 20px' }}>
        <FileTextOutlined style={{ fontSize: 64, color: '#1890ff', marginBottom: 16 }} />
        <Title level={2}>Reports & Analytics</Title>
        <Paragraph type="secondary">
          Generate comprehensive reports and analyze your fleet performance data.
        </Paragraph>
        <Space>
          <Button type="primary" icon={<BarChartOutlined />}>
            View Analytics
          </Button>
          <Button icon={<DownloadOutlined />}>
            Export Reports
          </Button>
        </Space>
      </div>
    </Card>
  );
};