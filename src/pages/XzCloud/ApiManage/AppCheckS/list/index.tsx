import React from 'react';
import { Form } from 'antd';
import { useAntdTable, useRequest } from 'ahooks';
import Context from './components/Context';
import Table from './components/Table';
import QueryForm from './components/QueryForm';
import { saasoperationOpenMessageFindMessageTemplateForTable } from '../service';
import {
  saasoperationOpenMessageTypeDroplist,
  saasoperationSysMainProductAppFindTreeProduct,
} from '../../service';

interface IProps {}

const PriceArea: React.FC<IProps> = () => {
  const [form] = Form.useForm<any>();
  const tableRes = useAntdTable(saasoperationOpenMessageFindMessageTemplateForTable, {
    initialData: {
      total: 0,
      list: [],
    },
    defaultPageSize: 20,
    form,
    defaultParams: [
      {
        pageSize: 10,
        current: 1,
      },
      {},
    ],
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
