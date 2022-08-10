import React, { useContext } from 'react';
import { Form, Input, TreeSelect } from 'antd';
import Context from './Context';
import TableQueryForm from '@/components/TableQueryForm';
import { trans } from '@/utils/tree';

const QueryForm: React.FC = () => {
  const {
    form,
    tableRes: { search },
  } = useContext(Context);

  return (
    <TableQueryForm search={search} onFinish={search.submit} form={form}>
      <Form.Item label="申请账号" name="phone">
        <Input placeholder="请输入申请账号" />
      </Form.Item>
    </TableQueryForm>
  );
};

export default QueryForm;
