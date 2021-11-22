import React from 'react';
import { Form } from 'antd';
import { useAntdTable } from 'ahooks';
import Context from './components/Context';
import Table from './components/Table';
import QueryForm from './components/QueryForm';
import type { SelectUserInfoListForm } from '../service';
import { selectUserInfoListForTable } from '../service';

interface IProps {}

const PriceArea: React.FC<IProps> = () => {
  const [form] = Form.useForm<SelectUserInfoListForm>();
  const tableRes = useAntdTable(selectUserInfoListForTable, {
    initialData: {
      total: 0,
      list: [],
    },
    defaultPageSize: 20,
    form,
  });

  return (
    <Context.Provider
      value={{
        form,
        tableRes,
      }}
    >
      <QueryForm />
      <Table />
    </Context.Provider>
  );
};

export default PriceArea;
