import React, { useContext } from 'react';
import { Form, Input } from 'antd';
import TableQueryForm from '@/components/TableQueryForm';
import Context from './Context';
import styles from '../index.module.less';

const QueryForm: React.FC = () => {
  const {
    tableRes: { search },
  } = useContext(Context);

  return (
    <TableQueryForm search={search} onFinish={search.submit}>
      {/* <Form.Item className={styles['form-item-name']} label="系统/主体名称" name="name">
        <Input placeholder="请输入系统或主体名称" allowClear />
      </Form.Item> */}
    </TableQueryForm>
  );
};

export default QueryForm;
