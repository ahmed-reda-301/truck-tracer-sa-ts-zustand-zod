import React from 'react';
import { Form, Input, Button, Card, Typography, Space, Divider, Alert, Checkbox } from 'antd';
import { UserOutlined, LockOutlined, TruckOutlined } from '@ant-design/icons';
import { useAuthActions, useAuthSelectors } from '../../store/authStore';

const { Title, Text } = Typography;

interface LoginPageProps {
  onSwitchToRegister: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSwitchToRegister }) => {
  const { login } = useAuthActions();
  const loading = useAuthSelectors.loading();
  const error = useAuthSelectors.error();
  const [form] = Form.useForm();

  const onFinish = async (values: { email: string; password: string; remember: boolean }) => {
    try {
      await login(values.email, values.password);
    } catch (error) {
      // Error is handled by the store
    }
  };

  const demoAccounts = [
    { email: 'admin@trucktracer.com', password: 'admin123', role: 'System Admin' },
    { email: 'manager@trucktracer.com', password: 'manager123', role: 'Operations Manager' },
    { email: 'driver@trucktracer.com', password: 'driver123', role: 'Driver' },
  ];

  const fillDemoAccount = (email: string, password: string) => {
    form.setFieldsValue({ email, password });
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px'
    }}>
      <Card
        style={{
          width: '100%',
          maxWidth: 400,
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <TruckOutlined style={{ fontSize: 48, color: '#1890ff', marginBottom: 16 }} />
          <Title level={2} style={{ margin: 0 }}>Truck Tracer</Title>
          <Text type="secondary">Transport Management System</Text>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            style={{ marginBottom: 24 }}
          />
        )}

        <Form
          form={form}
          name="login"
          onFinish={onFinish}
          layout="vertical"
          size="large"
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please input your email!' },
              { type: 'email', message: 'Please enter a valid email!' }
            ]}
          >
            <Input 
              prefix={<UserOutlined />} 
              placeholder="Enter your email" 
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: true, message: 'Please input your password!' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Enter your password"
            />
          </Form.Item>

          <Form.Item>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>Remember me</Checkbox>
              </Form.Item>
              <Button type="link" style={{ padding: 0 }}>
                Forgot password?
              </Button>
            </div>
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              style={{ width: '100%' }}
            >
              Sign In
            </Button>
          </Form.Item>
        </Form>

        <Divider>Demo Accounts</Divider>

        <Space direction="vertical" style={{ width: '100%' }}>
          {demoAccounts.map((account, index) => (
            <Button
              key={index}
              block
              onClick={() => fillDemoAccount(account.email, account.password)}
              style={{ textAlign: 'left' }}
            >
              <div>
                <div style={{ fontWeight: 500 }}>{account.role}</div>
                <div style={{ fontSize: 12, color: '#666' }}>{account.email}</div>
              </div>
            </Button>
          ))}
        </Space>

        <Divider />

        <div style={{ textAlign: 'center' }}>
          <Text>Don't have an account? </Text>
          <Button type="link" onClick={onSwitchToRegister} style={{ padding: 0 }}>
            Sign up now
          </Button>
        </div>
      </Card>
    </div>
  );
};