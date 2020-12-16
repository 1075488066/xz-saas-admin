import React from 'react';
import { Form, Input, Select, Button } from 'antd';
import { FormInstance } from 'antd/es/form';
import { useRequest } from 'ahooks';
import { PageListQueryForm, findSysMainProductList } from '@/services/pageList';

interface IProps {
  form: FormInstance<PageListQueryForm>;
  search: {
    type: 'simple' | 'advance';
    changeType: () => void;
    submit: () => void;
    reset: () => void;
  };
}

const QueryForm: React.FC<IProps> = ({ form, search }) => {
  return (
    <Form form={form} layout="inline" style={{ marginBottom: 16 }}>
      <Form.Item name="key">
        <Input placeholder="请输入页面名称和路径或识别码" />
      </Form.Item>
      <Form.Item>
        <Button type="primary" onClick={search.submit}>
          查询
        </Button>
      </Form.Item>
    </Form>
  );
};

export default QueryForm;
