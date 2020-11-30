import React, { useEffect } from 'react';
import { Form, Input, Select, Button } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { history, useRequest } from 'umi';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';
import { sysProductIds, storesysNoticeTypes, MainProductList } from '@/services/notice';
import { get, post } from '@/utils/request';

const QueryFrom: React.FC<{ form: FormInstance; search: any }> = ({ form, search }) => {
  const { data } = useRequest(() => get('/saasoperation/sysMainProduct/findSysMainProductList'), {
    initialData: [],
  });

  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="公告标题" name="storesysNoticeTitle">
          <Input placeholder="标题关键字" />
        </Form.Item>
        <Form.Item label="产品线" name="sysProductId">
          <Select onChange={() => search.submit()} allowClear placeholder="全部">
            {data.map(({ mainProductName, mainProductId }: MainProductList) => {
              return (
                <Select.Option value={mainProductId} key={mainProductId}>
                  {mainProductName}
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
