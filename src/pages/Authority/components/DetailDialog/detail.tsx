import React from 'react';
import { Form, Input, Select, Radio, Checkbox } from 'antd';

const Detail = () => {
  const [form] = Form.useForm();

  return (
    <Form form={form}>
      <Form.Item
        name="productParam"
        label="权限名称"
        rules={[{ required: true, message: '请输入' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="productParam"
        label="父级权限"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Select>
          <Select.Option value={1}>1</Select.Option>
        </Select>
      </Form.Item>
      <Form.Item
        name="productParam"
        label="权限类别"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Select>
          <Select.Option value={1}>1</Select.Option>
        </Select>
      </Form.Item>
      <Form.Item name="productParam" label="识别码" rules={[{ required: true, message: '请输入' }]}>
        <Input />
      </Form.Item>
      <Form.Item
        name="productParam"
        label="所属产品"
        rules={[{ required: true, message: '请输入' }]}
      >
        智慧零售
      </Form.Item>
      <Form.Item
        name="productParam"
        label="关联子产品"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Select>
          <Select.Option value={1}>1</Select.Option>
        </Select>
      </Form.Item>
      <Form.Item
        name="productParam"
        label="应用场所"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group>
          <Radio value="超管专属">超管专属</Radio>
          <Radio value="角色管理">角色管理</Radio>
          <Radio value="后端控制">后端控制</Radio>
        </Radio.Group>
      </Form.Item>
      <Form.Item
        name="productParam"
        label="适用组织"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Checkbox.Group>
          <Checkbox value="超管专属">超管专属</Checkbox>
          <Checkbox value="角色管理">角色管理</Checkbox>
          <Checkbox value="后端控制">后端控制</Checkbox>
        </Checkbox.Group>
      </Form.Item>
      <Form.Item
        name="productParam"
        label="服务过期禁用"
        rules={[{ required: true, message: '请选择' }]}
      >
        <Radio.Group>
          <Radio value="禁用">禁用</Radio>
          <Radio value="不禁用">不禁用</Radio>
        </Radio.Group>
      </Form.Item>
      <Form.Item name="productParam" label="是否必选项">
        <Radio.Group>
          <Radio value="否">否</Radio>
          <Radio value="是">是</Radio>
        </Radio.Group>
      </Form.Item>
    </Form>
  );
};

export default React.forwardRef(Detail);
