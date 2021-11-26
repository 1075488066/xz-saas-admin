import React, { useContext } from 'react';
import { Form, Input } from 'antd';
import Context from './Context';
import TableQueryForm from '@/components/TableQueryForm';

const QueryForm: React.FC = () => {
  const {
    form,
    tableRes: { search },
  } = useContext(Context);

  return (
    <TableQueryForm search={search} onFinish={search.submit} form={form}>
      <Form.Item label="分类名称" name="messageTypeName">
        <Input placeholder="请输入分类名称" />
      </Form.Item>
    </TableQueryForm>
  );
};

export default QueryForm;
