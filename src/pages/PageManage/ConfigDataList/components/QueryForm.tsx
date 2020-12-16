import React from 'react';
import { Form, Space, Button } from 'antd';
import { FormInstance } from 'antd/lib/form';
import { SearchOutlined } from '@ant-design/icons';
import MainProductListSelect from '@/components/MainProductListSelect';
import { ConfigDataQueryFrom } from '@/services/configData';
import { AhooksSearch } from '@/services/public';

interface IProps {
  form: FormInstance<ConfigDataQueryFrom>;
  search: AhooksSearch;
}

const QueryFrom: React.FC<IProps> = ({ form, search }) => {
  return (
    <div className="query-form-container">
      <Form layout="inline" form={form}>
        <Form.Item label="所属产品" name="mainProductId">
          <MainProductListSelect allowClear />
        </Form.Item>
        <Form.Item className="query-buttons">
          <Space size={16}>
            <Button type="primary" icon={<SearchOutlined />} onClick={search.submit}>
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
