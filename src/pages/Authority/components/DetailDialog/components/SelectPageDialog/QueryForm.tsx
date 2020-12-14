import React from 'react';
import { Form, Input, Select, Button } from 'antd';
import { FormInstance } from 'antd/es/form';
import { useRequest } from 'ahooks';
import { FindSysPageconfigDataPageParams, findSysMainProductList } from '@/services/pageList';

interface IProps {
  form: FormInstance<FindSysPageconfigDataPageParams>;
  search: {
    type: 'simple' | 'advance';
    changeType: () => void;
    submit: () => void;
    reset: () => void;
  };
}

const QueryForm: React.FC<IProps> = ({ form, search }) => {
  const mainProductList = useRequest(findSysMainProductList, {
    initialData: [],
    formatResult: (res) => res.data,
  });

  return (
    <Form form={form} layout="inline" style={{ marginBottom: 16 }}>
      <Form.Item name="key">
        <Input placeholder="请输入页面名称和路径或识别码" />
      </Form.Item>
      <Form.Item label="所属产品" name="mainProductId">
        <Select placeholder="全部">
          {mainProductList.data.map((item: any) => {
            return (
              <Select.Option value={item.mainProductId} key={item.mainProductId}>
                {item.mainProductName}
              </Select.Option>
            );
          })}
        </Select>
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
