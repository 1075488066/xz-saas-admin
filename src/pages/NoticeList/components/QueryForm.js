import React from 'react';
import { Form, Input, Select, Button, Card } from 'antd';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';

const QueryFrom = () => {
  return (
    <Card style={{ marginBottom: 16 }}>
      <Form layout="inline">
        <Form.Item label="公告标题">
          <Input placeholder="标题关键字" style={{ width: 230 }} />
        </Form.Item>
        <Form.Item label="产品线">
          <Select
            // onChange={() => search.submit()}
            allowClear
            style={{ width: 200 }}
            placeholder="全部"
          >
            <Select.Option value={1}>智慧零售saas</Select.Option>
            <Select.Option value={2}>内部运营平台</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item label="公告类型">
          <Select
            // onChange={() => search.submit()}
            allowClear
            style={{ width: 200 }}
            placeholder="全部"
          >
            <Select.Option value={1}>系统公告</Select.Option>
            <Select.Option value={2}>产品动态</Select.Option>
          </Select>
        </Form.Item>
        <Form.Item>
          <Button type="primary" icon={<SearchOutlined />}>
            查询
          </Button>
        </Form.Item>
        <Form.Item>
          <Button>重置</Button>
        </Form.Item>
        <Form.Item>
          <Button type="primary" icon={<PlusOutlined />}>
            新增
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default QueryFrom;
