import React, { useMemo } from 'react';
import { Form } from 'antd';
import { useAntdTable, useRequest } from 'ahooks';
import Context from './components/Context';
import Table from './components/Table';
import QueryForm from './components/QueryForm';
import type {} from '../service';
import { saasoperationOpenApiInfoFindApiInfoForTable } from '../service';
import {
  saasoperationOpenMessageTypeDroplist,
  saasoperationSysMainProductAppFindTreeProduct,
} from '../../service';
import { bfs } from '@/utils/tree';
import { useLocation } from 'umi';

interface IProps {}
const PriceArea: React.FC<IProps> = () => {
  const { data: typelist } = useRequest(saasoperationOpenMessageTypeDroplist, {
    initialData: [],
  });
  const { data: productlist } = useRequest(saasoperationSysMainProductAppFindTreeProduct, {
    initialData: [],
  });
  const $location = useLocation() as any;
  const value = $location?.query?.apiType && Number($location?.query?.apiType);
  const [form] = Form.useForm<any>();
  const tableRes = useAntdTable(saasoperationOpenApiInfoFindApiInfoForTable, {
    initialData: {
      total: 0,
      list: [],
    },
    defaultPageSize: 20,
    defaultParams: [
      {
        pageSize: 20,
        current: 1,
      },
      {
        apiType: value,
      },
    ],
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
function usegemo(arg0: () => void, arg1: never[]) {
  throw new Error('Function not implemented.');
}
