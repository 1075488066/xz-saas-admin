import React from 'react';
import { Form, Input, Space, Button } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { history } from 'umi';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';

const QueryFrom: React.FC<{ form: FormInstance; search: any }> = ({ form, search }) => {
  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="产品名称" name="mainProductName">
          <Input placeholder="标题关键字" />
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
              onClick={() => history.push({ pathname: '/subroduct/detail', state: {} })}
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
