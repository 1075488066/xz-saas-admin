import React from 'react';
import { Form } from 'antd';
import { useAntdTable, useRequest } from 'ahooks';
import Context from './components/Context';
import Table from './components/Table';
import QueryForm from './components/QueryForm';
import { saasoperationOpenMessageFindMessageTemplateForTable } from '../service';
import { bfs } from '@/utils/tree';
import {
  saasoperationOpenMessageTypeDroplist,
  saasoperationSysMainProductAppFindTreeProduct,
} from '../../service';
import { useLocation } from 'react-router-dom';

interface IProps {}

const PriceArea: React.FC<IProps> = () => {
  const { data: typelist } = useRequest(saasoperationOpenMessageTypeDroplist) as any;
  const { data: productlist } = useRequest(saasoperationSysMainProductAppFindTreeProduct) as any;
  console.log(typelist, 'typelist', productlist, 'productlist');
  //遍历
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
  bfs({
    list: productlist || [],
    chilrenName: 'subProducts',
    selfId: 'id',
    parentId: 'parentId',
    transform: {
      title: 'productName',
      value: 'id',
      children: 'subProducts',
      key: 'id',
    },
  });
  const [form] = Form.useForm<any>();
  const $location = useLocation() as any;
  const value = $location?.query?.msgType && Number($location?.query?.msgType);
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
      {
        msgType: value,
      },
    ],
  });

  return (
    <Context.Provider
      value={{
        form,
        tableRes,
        typelist,
        productlist,
      }}
    >
      <QueryForm />
      <Table />
    </Context.Provider>
  );
};

export default PriceArea;
