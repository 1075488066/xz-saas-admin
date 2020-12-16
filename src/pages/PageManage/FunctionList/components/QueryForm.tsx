import React from 'react';
import { Form, Input, Space, Button, Select } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { SearchOutlined } from '@ant-design/icons';
import { useRequest } from 'ahooks';
import { findSysMainProductList } from '@/services/productList';
import { SelectFuncDataListParams } from '@/services/functionList';

const renderOptions = (list: any, id = 'id', name = 'name') => {
  return list.map((d: any, i: number) => {
    return (
      <Select.Option value={d[id]} key={i}>
        {d[name]}
      </Select.Option>
    );
  });
};

interface IProps {
  form: FormInstance<SelectFuncDataListParams>;
  search: any;
}

const QueryFrom: React.FC<IProps> = ({ form, search }) => {
  const mainProductList = useRequest(findSysMainProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });

  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="功能搜索" name="funcParam">
          <Input placeholder="请输入功能名称或识别码" allowClear />
        </Form.Item>
        <Form.Item label="所属产品" name="mainProductId">
          <Select placeholder="全部" allowClear>
            {renderOptions(mainProductList.data, 'mainProductId', 'mainProductName')}
          </Select>
        </Form.Item>
        <Form.Item label="所属页面" name="pageParam">
          <Input placeholder="请输入页面名称或路径或识别码" allowClear />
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
