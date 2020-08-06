import React from 'react';
import { Form, Input, Select, Button } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { history } from 'umi';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';
import { sysProductIds, storesysNoticeTypes } from '@/services/notice';

const QueryFrom: React.FC<{ form: FormInstance; search: any }> = ({ form, search }) => {
  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="公告标题" name="storesysNoticeTitle">
          <Input placeholder="标题关键字" />
        </Form.Item>
        <Form.Item label="产品线" name="sysProductId">
          <Select onChange={() => search.submit()} allowClear placeholder="全部">
            {sysProductIds.map(({ label, value }) => {
              return (
                <Select.Option value={value} key={value}>
                  {label}
                </Select.Option>
              );
            })}
          </Select>
        </Form.Item>
        <Form.Item label="公告类型" name="storesysNoticeType">
          <Select onChange={() => search.submit()} allowClear placeholder="全部">
            {storesysNoticeTypes.map(({ label, value }) => {
              return (
                <Select.Option value={value} key={value}>
                  {label}
                </Select.Option>
              );
            })}
          </Select>
        </Form.Item>
        <Form.Item className="query-buttons">
          <Button type="primary" icon={<SearchOutlined />} onClick={() => search.submit()}>
            查询
          </Button>
          <Button style={{ marginLeft: 16 }} onClick={() => form.resetFields()}>
            重置
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            style={{ marginLeft: 16 }}
            onClick={() => history.push('/notice/detail')}
          >
            新增
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default QueryFrom;
