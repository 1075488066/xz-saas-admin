import React from 'react';
import { Form, Input, Space, Button, Select } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { history } from 'umi';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';

const QueryFrom: React.FC<{ handleAdd: any; form: FormInstance; search: any }> = ({
  handleAdd,
  form,
  search,
}) => {
  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="接口名称/路径" name="authApiName">
          <Input placeholder="请输入接口名称/路径" />
        </Form.Item>
        <Form.Item label="类型" name="authApiType">
          <Select allowClear placeholder="全部">
            <Select.Option value={0} key={0}>
              saas鉴权接口
            </Select.Option>
            <Select.Option value={1} key={1}>
              开放平台接口
            </Select.Option>
          </Select>
        </Form.Item>
        <Form.Item className="query-buttons">
          <Space size={16}>
            <Button type="primary" icon={<SearchOutlined />} onClick={() => search.submit()}>
              查询
            </Button>
            <Button onClick={() => search.reset()}>重置</Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                handleAdd();
              }}
            >
              新增
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </div>
  );
};

export default QueryFrom;
