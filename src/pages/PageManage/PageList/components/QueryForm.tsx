import React from 'react';
import { Form, Input, Space, Button, Select } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { SearchOutlined } from '@ant-design/icons';
import { useRequest } from 'ahooks';
import {
  pageStatusList,
  showSelectedList,
  findSysMainProductList,
  FindSysPageconfigDataPageParams,
} from '@/services/pageList';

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
  form: FormInstance<FindSysPageconfigDataPageParams>;
  search: {
    type: 'simple' | 'advance';
    changeType: () => void;
    submit: () => void;
    reset: () => void;
  };
}

const QueryFrom: React.FC<IProps> = ({ form, search }) => {
  const mainProductList = useRequest(findSysMainProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });

  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="页面搜索" name="key">
          <Input placeholder="请输入页面名称或路径或识别码" />
        </Form.Item>
        <Form.Item label="所属产品" name="mainProductId">
          <Select placeholder="全部">
            {renderOptions(mainProductList.data, 'mainProductId', 'mainProductName')}
          </Select>
        </Form.Item>
        <Form.Item label="是否白名单" name="inWritelist">
          <Select placeholder="全部">{renderOptions(pageStatusList)}</Select>
        </Form.Item>
        <Form.Item label="已使用" name="isShowSelected">
          <Select placeholder="全部">{renderOptions(showSelectedList)}</Select>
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
