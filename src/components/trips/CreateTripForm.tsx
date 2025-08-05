import React from 'react';
import { Modal, Form, Input, InputNumber, Select, DatePicker, Row, Col, message } from 'antd';
import { useTripActions } from '../../store/tripStore';
import { CARGO_TYPES, formatCargoType } from '../../types/trip';
import { mockCities } from '../../api/mockData';

const { Option } = Select;
const { TextArea } = Input;

interface CreateTripFormProps {
  visible: boolean;
  onHide: () => void;
  onSuccess?: () => void;
}

export const CreateTripForm: React.FC<CreateTripFormProps> = ({ 
  visible, 
  onHide, 
  onSuccess 
}) => {
  const { createTrip } = useTripActions();
  const [form] = Form.useForm();

  const handleSubmit = async (values: any) => {
    try {
      await createTrip({
        ...values,
        truckId: '550e8400-e29b-41d4-a716-446655440001',
        driverId: '660e8400-e29b-41d4-a716-446655440001',
        scheduledDeparture: values.scheduledDeparture.toISOString(),
        estimatedArrival: values.estimatedArrival.toISOString(),
      });
      form.resetFields();
      onSuccess?.();
    } catch (error) {
      message.error('Failed to create trip');
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onHide();
  };

  const truckOptions = [
    { label: 'Truck #001 - John Doe', value: '550e8400-e29b-41d4-a716-446655440001' },
    { label: 'Truck #002 - Jane Smith', value: '550e8400-e29b-41d4-a716-446655440002' },
    { label: 'Truck #003 - Mike Johnson', value: '550e8400-e29b-41d4-a716-446655440003' },
  ];

  const driverOptions = [
    { label: 'John Doe', value: '660e8400-e29b-41d4-a716-446655440001' },
    { label: 'Jane Smith', value: '660e8400-e29b-41d4-a716-446655440002' },
    { label: 'Mike Johnson', value: '660e8400-e29b-41d4-a716-446655440003' },
  ];

  return (
    <Modal
      title="Create New Trip"
      open={visible}
      onCancel={handleCancel}
      onOk={() => form.submit()}
      okText="Create Trip"
      cancelText="Cancel"
      width={800}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          cargoWeight: 1,
          price: 1000,
        }}
      >
        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="truckId"
              label="Truck"
              rules={[{ required: true, message: 'Please select a truck' }]}
            >
              <Select placeholder="Select truck">
                {truckOptions.map(truck => (
                  <Option key={truck.value} value={truck.value}>
                    {truck.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="driverId"
              label="Driver"
              rules={[{ required: true, message: 'Please select a driver' }]}
            >
              <Select placeholder="Select driver">
                {driverOptions.map(driver => (
                  <Option key={driver.value} value={driver.value}>
                    {driver.label}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="origin"
              label="Origin"
              rules={[{ required: true, message: 'Please select origin' }]}
            >
              <Select placeholder="Select origin city" showSearch>
                {mockCities.map(city => (
                  <Option key={city} value={city}>
                    {city}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="destination"
              label="Destination"
              rules={[{ required: true, message: 'Please select destination' }]}
            >
              <Select placeholder="Select destination city" showSearch>
                {mockCities.map(city => (
                  <Option key={city} value={city}>
                    {city}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="cargoType"
              label="Cargo Type"
              rules={[{ required: true, message: 'Please select cargo type' }]}
            >
              <Select placeholder="Select cargo type">
                {CARGO_TYPES.map(type => (
                  <Option key={type} value={type}>
                    {formatCargoType(type)}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="cargoWeight"
              label="Cargo Weight (tons)"
              rules={[{ required: true, message: 'Please enter cargo weight' }]}
            >
              <InputNumber
                min={0.1}
                max={50}
                step={0.1}
                placeholder="Enter weight"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          name="cargoDescription"
          label="Cargo Description"
        >
          <TextArea
            rows={2}
            placeholder="Describe the cargo..."
          />
        </Form.Item>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="scheduledDeparture"
              label="Scheduled Departure"
              rules={[{ required: true, message: 'Please select departure time' }]}
            >
              <DatePicker
                showTime
                format="YYYY-MM-DD HH:mm"
                placeholder="Select departure time"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="estimatedArrival"
              label="Estimated Arrival"
              rules={[{ required: true, message: 'Please select arrival time' }]}
            >
              <DatePicker
                showTime
                format="YYYY-MM-DD HH:mm"
                placeholder="Select arrival time"
                style={{ width: '100%' }}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={8}>
            <Form.Item
              name="customerName"
              label="Customer Name"
              rules={[{ required: true, message: 'Please enter customer name' }]}
            >
              <Input placeholder="Enter customer name" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="customerEmail"
              label="Customer Email"
              rules={[
                { required: true, message: 'Please enter customer email' },
                { type: 'email', message: 'Please enter valid email' }
              ]}
            >
              <Input placeholder="Enter customer email" />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item
              name="customerPhone"
              label="Customer Phone"
              rules={[{ required: true, message: 'Please enter customer phone' }]}
            >
              <Input placeholder="Enter customer phone" />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col span={12}>
            <Form.Item
              name="price"
              label="Trip Price (USD)"
              rules={[{ required: true, message: 'Please enter trip price' }]}
            >
              <InputNumber
                min={1}
                placeholder="Enter price"
                style={{ width: '100%' }}
                prefix="$"
              />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="notes"
              label="Additional Notes"
            >
              <TextArea
                rows={2}
                placeholder="Enter any additional notes..."
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};