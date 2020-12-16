import React from 'react';
import { Form, Input, Space, Button, Select } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { SearchOutlined } from '@ant-design/icons';
import { pageStatusList, showSelectedList, PageListQueryForm } from '@/services/pageList';
import { AhooksSearch } from '@/services/public';
import MainProductListSelect from '@/components/MainProductListSelect';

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
  form: FormInstance<PageListQueryForm>;
  search: AhooksSearch;
}

const QueryFrom: React.FC<IProps> = ({ form, search }) => {
  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="页面搜索" name="key">
          <Input placeholder="请输入页面名称或路径或识别码" allowClear />
        </Form.Item>
        <Form.Item label="所属产品" name="mainProductId">
          <MainProductListSelect allowClear />
        </Form.Item>
        <Form.Item label="是否白名单" name="inWritelist">
          <Select placeholder="全部" allowClear>
            {renderOptions(pageStatusList)}
          </Select>
        </Form.Item>
        {/* <Form.Item label="已使用" name="isShowSelected">
          <Select placeholder="全部" allowClear>
            {renderOptions(showSelectedList)}
          </Select>
        </Form.Item> */}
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
