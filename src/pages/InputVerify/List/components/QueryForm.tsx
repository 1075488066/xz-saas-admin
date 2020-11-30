import React from 'react';
import { Form, Select, Space, Button } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { SearchOutlined } from '@ant-design/icons';

const { Option } = Select;

const QueryFrom: React.FC<{ form: FormInstance; search: any }> = ({ form, search }) => {
  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="审核状态" name="checkStatus">
          <Select allowClear placeholder="请选择">
            <Option value={0}>未提交</Option>
            <Option value={1}>待审核</Option>
            <Option value={2}>审核失败</Option>
            <Option value={3}>审核成功</Option>
          </Select>
        </Form.Item>
        <Form.Item className="query-buttons">
          <Space size={16}>
            <Button type="primary" icon={<SearchOutlined />} onClick={() => search.submit()}>
              查询
            </Button>
            <Button onClick={() => search.reset()}>重置</Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default QueryFrom;
