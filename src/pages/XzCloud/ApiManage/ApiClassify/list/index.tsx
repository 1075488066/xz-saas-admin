import React from 'react';
import { Form } from 'antd';
import { useAntdTable, useRequest } from 'ahooks';
import Context from './components/Context';
import Table from './components/Table';
import QueryForm from './components/QueryForm';
import {
  saasoperationOpenMessageTypeDroplist,
  saasoperationOpenMessageTypeForTable,
} from '../service';
import { bfs } from '@/utils/tree';

interface IProps {}

const PriceArea: React.FC<IProps> = () => {
  const { data: typelist } = useRequest(saasoperationOpenMessageTypeDroplist, {
    initialData: [],
  });
  const [form] = Form.useForm<any>();
  const tableRes = useAntdTable(saasoperationOpenMessageTypeForTable, {
    initialData: {
      total: 0,
      list: [],
    },
    defaultPageSize: 20,
    form,
  });

  bfs({
    list: typelist || [],
    chilrenName: 'dtoList',
    selfId: 'messageTypeId',
    parentId: 'messageTypeParentId',
    transform: {
      title: 'messageTypeName',
      value: 'messageTypeId',
      children: 'dtoList',
      key: 'messageTypeId',
    },
  });

  return (
    <Context.Provider
      value={{
        form,
        tableRes,
        typelist,
      }}
    >
      <QueryForm />
      <Table />
    </Context.Provider>
  );
};

export default PriceArea;
