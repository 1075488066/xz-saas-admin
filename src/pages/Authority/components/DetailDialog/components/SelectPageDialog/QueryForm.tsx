import React from 'react';
import { Form, Input, Button, Select } from 'antd';
import { FormInstance } from 'antd/es/form';
import { PageListQueryForm } from '@/services/pageList';

interface IProps {
  /** 子产品id */
  subProductId: number;
  form: FormInstance<PageListQueryForm>;
  search: {
    type: 'simple' | 'advance';
    changeType: () => void;
    submit: () => void;
    reset: () => void;
  };
}

const QueryForm: React.FC<IProps> = ({ subProductId, form, search }) => {
  return (
    <Form
      form={form}
      layout="inline"
      style={{ marginBottom: 16 }}
      initialValues={{ isShowSelected: 1 }}
      onFinish={search.submit}
    >
      <Form.Item name="key">
        <Input placeholder="请输入页面名称和路径或识别码" />
      </Form.Item>
      {!!subProductId && (
        <Form.Item label="过滤已使用" name="isShowSelected">
          <Select placeholder="全部" allowClear>
            {/* /** 是否展示已选择 0否 1是（默认值0） isShowSelected?: 0 | 1; */}
            <Select.Option value={0}>否</Select.Option>
            <Select.Option value={1}>是</Select.Option>
          </Select>
        </Form.Item>
      )}
      <Form.Item>
        <Button type="primary" htmlType="submit" onClick={search.submit}>
          查询
        </Button>
      </Form.Item>
    </Form>
  );
};

export default QueryForm;
