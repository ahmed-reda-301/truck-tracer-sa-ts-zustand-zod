import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Button, Space, Typography, theme } from 'antd';
import type { MenuProps } from 'antd';
import {
  DashboardOutlined,
  TruckOutlined,
  UserOutlined,
  TeamOutlined,
  FileTextOutlined,
  SettingOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BellOutlined,
  MailOutlined
} from '@ant-design/icons';
import { AuthGuard } from './components/auth/AuthGuard';
import { Dashboard } from './components/dashboard/Dashboard';
import { TripManagement } from './components/trips/TripManagement';
import { TruckManagement } from './components/trucks/TruckManagement';
import { DriverManagement } from './components/drivers/DriverManagement';
import { CustomerManagement } from './components/customers/CustomerManagement';
import { ReportsPage } from './components/reports/ReportsPage';
import { SettingsPage } from './components/settings/SettingsPage';
import { useAuthSelectors, useAuthActions } from './store/authStore';

// Import Ant Design CSS
import 'antd/dist/reset.css';

const { Header, Sider, Content, Footer } = Layout;
const { Title, Text } = Typography;

const AppContent: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [selectedKey, setSelectedKey] = useState('dashboard');
  const user = useAuthSelectors.user();
  const isAdmin = useAuthSelectors.isAdmin();
  const isManager = useAuthSelectors.isManager();
  const { logout } = useAuthActions();
  
  const {
    token: { colorBgContainer },
  } = theme.useToken();

  // Menu items based on user role
  const getMenuItems = () => {
    const baseItems = [
      {
        key: 'dashboard',
        icon: <DashboardOutlined />,
        label: 'Dashboard',
      },
      {
        key: 'trips',
        icon: <TruckOutlined />,
        label: 'Trips',
      },
    ];

    if (isAdmin || isManager) {
      baseItems.push(
        {
          key: 'trucks',
          icon: <TruckOutlined />,
          label: 'Trucks',
        },
        {
          key: 'drivers',
          icon: <TeamOutlined />,
          label: 'Drivers',
        },
        {
          key: 'customers',
          icon: <UserOutlined />,
          label: 'Customers',
        },
        {
          key: 'reports',
          icon: <FileTextOutlined />,
          label: 'Reports',
        }
      );
    }

    if (isAdmin) {
      baseItems.push({
        key: 'settings',
        icon: <SettingOutlined />,
        label: 'Settings',
      });
    }

    return baseItems;
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Profile',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      onClick: logout,
    },
  ];

  const renderContent = () => {
    switch (selectedKey) {
      case 'dashboard':
        return <Dashboard />;
      case 'trips':
        return <TripManagement />;
      case 'trucks':
        return <TruckManagement />;
      case 'drivers':
        return <DriverManagement />;
      case 'customers':
        return <CustomerManagement />;
      case 'reports':
        return <ReportsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed}
        style={{
          background: colorBgContainer,
          boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)',
        }}
      >
        <div style={{ 
          height: 64, 
          margin: 16, 
          display: 'flex', 
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'flex-start'
        }}>
          <TruckOutlined style={{ fontSize: 24, color: '#1890ff', marginRight: collapsed ? 0 : 8 }} />
          {!collapsed && (
            <Title level={4} style={{ margin: 0, color: '#1890ff' }}>
              Truck Tracer
            </Title>
          )}
        </div>
        
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={getMenuItems()}
          onClick={({ key }) => setSelectedKey(key)}
          style={{ borderRight: 0 }}
        />
      </Sider>
      
      <Layout>
        <Header style={{ 
          padding: '0 24px', 
          background: colorBgContainer,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 2px 8px 0 rgba(29,35,41,.05)'
        }}>
          <Space>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              style={{ fontSize: '16px', width: 64, height: 64 }}
            />
            <Title level={3} style={{ margin: 0 }}>
              {getMenuItems().find(item => item.key === selectedKey)?.label}
            </Title>
          </Space>
          
          <Space size="middle">
            <Button type="text" icon={<BellOutlined />} />
            <Button type="text" icon={<MailOutlined />} />
            
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Space style={{ cursor: 'pointer' }}>
                <Avatar icon={<UserOutlined />} />
                <div style={{ display: collapsed ? 'none' : 'block' }}>
                  <Text strong>{user?.name}</Text>
                  <br />
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {user?.role === 'admin' ? 'System Admin' : 
                     user?.role === 'manager' ? 'Operations Manager' : 'Driver'}
                  </Text>
                </div>
              </Space>
            </Dropdown>
          </Space>
        </Header>
        
        <Content style={{ 
          margin: '24px',
          padding: '24px',
          background: colorBgContainer,
          borderRadius: '8px',
          minHeight: 280,
        }}>
          {renderContent()}
        </Content>
        
        <Footer style={{ textAlign: 'center', background: colorBgContainer }}>
          <Text type="secondary">
            © 2024 Truck Tracer System. All rights reserved. Built with React & Ant Design
          </Text>
        </Footer>
      </Layout>
    </Layout>
  );
};

function App() {
  return (
    <AuthGuard>
      <AppContent />
    </AuthGuard>
  );
}

export default App;